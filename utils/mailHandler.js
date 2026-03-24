const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 2525,
    secure: false,
    auth: {
        user: "7438d014c628fb",   // ← Điền SMTP user từ Mailtrap vào đây
        pass: "137d8d351e3116",   // ← Điền SMTP pass từ Mailtrap vào đây
    },
});

module.exports = {
    sendMail: async (to, url) => {
        const info = await transporter.sendMail({
            from: 'Admin@hahah.com',
            to: to,
            subject: "request resetpassword email",
            text: "click vao day de reset",
            html: "click vao <a href=" + url + ">day</a> de reset",
        });
        console.log("Message sent:", info.messageId);
    },

    sendPasswordMail: async (to, username, password) => {
        const info = await transporter.sendMail({
            from: '"App Admin" <admin@app.com>',
            to: to,
            subject: "Tài khoản của bạn đã được tạo",
            text: `Xin chào ${username},\n\nTài khoản của bạn đã được tạo thành công.\n\nThông tin đăng nhập:\n- Username: ${username}\n- Password: ${password}\n\nVui lòng đổi mật khẩu sau khi đăng nhập!\n\nTrân trọng,\nAdmin`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 32px;">
                    <h2 style="color: #4A90E2;">🎉 Chào mừng, ${username}!</h2>
                    <p>Tài khoản của bạn đã được tạo thành công trên hệ thống.</p>
                    <table style="width:100%; border-collapse:collapse; margin: 20px 0;">
                        <tr>
                            <td style="padding:8px; background:#f5f5f5; font-weight:bold; border-radius:4px;">Username</td>
                            <td style="padding:8px;">${username}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px; background:#f5f5f5; font-weight:bold; border-radius:4px;">Password</td>
                            <td style="padding:8px; font-family:monospace; letter-spacing:2px;">${password}</td>
                        </tr>
                    </table>
                    <p style="color:#e53935;"><strong>⚠️ Vui lòng đổi mật khẩu ngay sau khi đăng nhập!</strong></p>
                    <p style="color:#888; font-size:12px;">Trân trọng, <br/><strong>Admin</strong></p>
                </div>
            `,
        });
        console.log("Password mail sent to:", to, "| messageId:", info.messageId);
    }
};