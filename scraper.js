import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";

// Necesario en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ⚠️ Ignorar certificado vencido (SOLO DESARROLLO)
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

const baseUrl = "https://data.cultura.cdmx.gob.mx/nochedemuseos/Programa2/";

async function scrapeImages() {
  try {
    console.log("Obteniendo HTML...");

    const { data } = await axios.get(baseUrl, {
      httpsAgent,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 15000,
    });

    const $ = cheerio.load(data);
    const images = [];

    $("ul.lb-album img").each((i, el) => {
      const src = $(el).attr("src");
      if (src && !images.includes(src)) {
        images.push(src);
      }
    });

    console.log(`Se encontraron ${images.length} imágenes.`);

    const imagesDir = path.join(__dirname, "public/images");

    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true });
      console.log("Carpeta creada: public/images");
    }

    for (let imagePath of images) {
      const imageUrl = baseUrl + imagePath;
      const fileName = path.basename(imagePath);

      try {
        const response = await axios({
          url: imageUrl,
          responseType: "stream",
          httpsAgent,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
        });

        const writer = fs.createWriteStream(
          path.join(imagesDir, fileName)
        );

        response.data.pipe(writer);

        await new Promise((resolve, reject) => {
          writer.on("finish", resolve);
          writer.on("error", reject);
        });

        console.log("Descargada:", fileName);

        await new Promise((r) => setTimeout(r, 2000));
      } catch (err) {
        console.log("Error descargando:", fileName);
      }
    }

    console.log("Proceso terminado.");
  } catch (error) {
    console.error("Error general:", error.message);
  }
}

scrapeImages();