import nodemailer from "nodemailer";

// transportador: configuración que le indica al nodemailer cómo y desde dónde vamos a enviar los correso electrónicos
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

export default transporter;