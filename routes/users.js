var express = require("express");
var router = express.Router();
let { CreateUserValidator, validationResult } = require('../utils/validatorHandler')
let userModel = require("../schemas/users");
let roleModel = require("../schemas/roles");
let userController = require('../controllers/users')
let { CheckLogin, CheckRole } = require('../utils/authHandler')
let { sendPasswordMail } = require('../utils/mailHandler')
let { uploadExcel } = require('../utils/uploadHandler')
let exceljs = require('exceljs')
let path = require('path')
let fs = require('fs')
let crypto = require('crypto')


router.get("/", CheckLogin, CheckRole("ADMIN", "MODERATOR"), async function (req, res, next) {
  let users = await userModel
    .find({ isDeleted: false })
    .populate({
      path: 'role',
      select: 'name'
    })
  res.send(users);
});

router.get("/:id",CheckLogin,CheckRole("ADMIN"), async function (req, res, next) {
  try {
    let result = await userModel
      .find({ _id: req.params.id, isDeleted: false })
    if (result.length > 0) {
      res.send(result);
    }
    else {
      res.status(404).send({ message: "id not found" });
    }
  } catch (error) {
    res.status(404).send({ message: "id not found" });
  }
});

// ─── IMPORT USERS FROM UPLOADED EXCEL FILE ───────────────────────────────────
router.post("/import", CheckLogin, CheckRole("ADMIN"), uploadExcel.single('file'), async function (req, res, next) {
    if (!req.file) {
        return res.status(400).send({ message: "Vui lòng upload file Excel (.xlsx)" });
    }
    let filePath = path.join(__dirname, '../uploads', req.file.filename);
    try {
        // 1. Tìm role có name = 'user'
        let userRole = await roleModel.findOne({ name: "user", isDeleted: false });
        if (!userRole) {
            fs.unlinkSync(filePath);
            return res.status(400).send({ message: "Không tìm thấy role 'user' trong DB" });
        }

        // 2. Đọc file Excel vừa upload
        let workBook = new exceljs.Workbook();
        await workBook.xlsx.readFile(filePath);
        let worksheet = workBook.worksheets[0];

        let results = [];

        // Helper: lấy text thuần từ cell (string, rich text, hyperlink, formula)
        function getCellText(cell) {
            const v = cell.value;
            if (!v) return '';
            if (typeof v === 'string') return v.trim();
            if (typeof v === 'number') return String(v).trim();
            // Rich text: { richText: [{text:'...'}, ...] }
            if (v.richText) return v.richText.map(r => r.text).join('').trim();
            // Hyperlink: { text: '...', hyperlink: '...' }
            if (v.text) return String(v.text).trim();
            // Formula cell: { formula: '...', result: 'user@email.com' }
            if (v.result !== undefined) return String(v.result).trim();
            return String(v).trim();
        }

        // 3. Duyệt từng dòng (bỏ dòng header = dòng 1)
        for (let index = 2; index <= worksheet.rowCount; index++) {
            const row = worksheet.getRow(index);
            let username = getCellText(row.getCell(1));
            let email    = getCellText(row.getCell(2));

            if (!username || !email) continue;

            // 4. Sinh password random 16 ký tự
            let rawPassword = crypto.randomBytes(12).toString('base64').slice(0, 16);

            try {
                let existUser = await userModel.findOne({
                    $or: [{ username }, { email }],
                    isDeleted: false
                });
                if (existUser) {
                    results.push({ row: index, username, email, success: false, message: "username hoặc email đã tồn tại" });
                    continue;
                }

                // 5. Tạo user mới
                await userController.CreateAnUser(
                    username, rawPassword, email, userRole._id,
                    null, "", undefined, true, 0
                );

                // 6. Gửi email thông báo password
                await sendPasswordMail(email, username, rawPassword);

                results.push({ row: index, username, email, success: true, message: "Tạo thành công, email đã gửi" });
            } catch (err) {
                results.push({ row: index, username, email, success: false, message: err.message });
            }
        }

        fs.unlinkSync(filePath); // Xoá file tạm sau khi xử lý
        res.send({ total: results.length, results });
    } catch (err) {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).send({ message: err.message });
    }
});

router.post("/", CreateUserValidator, validationResult, async function (req, res, next) {
  try {
    let newItem = await userController.CreateAnUser(
      req.body.username, req.body.password, req.body.email, req.body.role
    )
    res.send(newItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

router.put("/:id", async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await
      userModel.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedItem) return res.status(404).send({ message: "id not found" });

    let populated = await userModel
      .findById(updatedItem._id)
    res.send(populated);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

router.delete("/:id", async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await userModel.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).send({ message: "id not found" });
    }
    res.send(updatedItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});


module.exports = router;