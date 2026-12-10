import mongoose from "mongoose";
import bcrypt from "bcrypt";

const usuarioSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true,
            minlength: 3
        },
        apellido: {
            type: String,
            required: true,
            trim: true,
            minlength: 3
        },
        telefono: {
            type: String,
            required: true,
            trim: true,
            match: /^[0-9]{10}$/
        },
        correo: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },
        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },
        rol: {
            type: String,
            enum: ["Encargado", "Enfermero"],
            default: "Enfermero"
        },
        estado: {
            type: Boolean,
            default: true
        },

        correoConfirmado: {
            type: Boolean,
            default: false
        },
        tokenConfirmacion: {
            type: String,
            select: false
        },
        tokenConfirmacionExpira: {
            type: Date,
            select: false
        }
    },
    {
        timestamps: true
    }
);

// Esto que estpa aquí es cuando ya guardo el usuario
usuarioSchema.pre("save", async function () {
    if (!this.isModified("password")){
        return;
    };

    this.password = await bcrypt.hash(this.password, 12);
});

usuarioSchema.methods.compararPassword = async function (password) {
    return await bcrypt.compare(password, this.password);
} 

const Usuario = mongoose.model("Usuario", usuarioSchema);

export default Usuario;