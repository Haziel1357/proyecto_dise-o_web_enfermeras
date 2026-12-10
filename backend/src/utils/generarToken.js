import jwt from "jsonwebtoken";

const generarToken = async (usuario) => {
    return jwt.sign({
        rol: usuario.rol
    },
        process.env.JWT_SECRET, // La firma del token
        {
            subject: usuario._id.toString(), // Indica quién es el propietario del token
            expiresIn: process.env.JWT_EXPIRES_IN || "1h",
            algorithm: "HS256"
        }
    );
};

export default generarToken;