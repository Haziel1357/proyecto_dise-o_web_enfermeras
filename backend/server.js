import "dotenv/config";
import app from "./src/app.js";
import conectarDB from "./src/config/database.js";

const PORT = process.env.PORT || 3000;

const iniciarServidor = async () => {
    try {
        await conectarDB();

        app.listen(PORT, () => {
            console.log(`El servidor se encuentra ejecutándose en el http://localhost:${PORT}`)
        });

    }catch(error){
        console.error("Error al intentar conectar con la base de datos");
        process.exit(1); // Sirve para finalizar inmediatamente la ejecución del proyecto en Node.js
    }
}

iniciarServidor();