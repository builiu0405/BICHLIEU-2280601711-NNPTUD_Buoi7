const exceljs = require('exceljs');
const path = require('path');

async function debugExcel() {
    let workBook = new exceljs.Workbook();
    // Thử cả 2 đường dẫn
    let filePath = path.join(__dirname, 'uploads', 'user.xlsx');
    await workBook.xlsx.readFile(filePath);
    let worksheet = workBook.worksheets[0];

    console.log('Total rows:', worksheet.rowCount);
    for (let i = 1; i <= Math.min(4, worksheet.rowCount); i++) {
        const row = worksheet.getRow(i);
        let c1 = row.getCell(1);
        let c2 = row.getCell(2);
        console.log(`\n--- Row ${i} ---`);
        console.log('Col1 value:', JSON.stringify(c1.value));
        console.log('Col1 type:', typeof c1.value);
        console.log('Col2 value:', JSON.stringify(c2.value));
        console.log('Col2 type:', typeof c2.value);
    }
}

debugExcel().then(() => process.exit()).catch(e => { console.error(e); process.exit(1); });
