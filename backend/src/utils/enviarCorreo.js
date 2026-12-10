import transporter from "../config/email.js";
const enviarCorreo = async (destinatario, enlace) => {
    await transporter.sendMail({
        from: `"MediFlow" <${process.env.EMAIL_USER}>`,
        to: destinatario,
        subject: "Confirma tu cuenta de MediFlow",
        text: `Bienvenido a MediFlow.
        Para confirmar tu cuenta, abre el siguiente enlace:
        ${enlace}
        El enlace vence en 30 minutos.
        Si no solicitaste esta cuenta, ignora este mensaje.
        `
    });
};

export default enviarCorreo;