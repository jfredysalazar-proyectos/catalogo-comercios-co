import sharp from "sharp";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

/**
 * Agregar marca de agua a una imagen
 * @param imageUrl URL de la imagen original
 * @param watermarkText Texto de la marca de agua
 * @returns URL de la imagen con marca de agua
 */
export async function addWatermarkToImage(
  imageUrl: string,
  watermarkText: string
): Promise<string> {
  try {
    // Descargar la imagen original
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error("No se pudo descargar la imagen");
    }

    const imageBuffer = await response.arrayBuffer();

    // Crear SVG de marca de agua
    const watermarkSvg = Buffer.from(`
      <svg width="500" height="100" xmlns="http://www.w3.org/2000/svg">
        <text 
          x="50%" 
          y="50%" 
          dominant-baseline="middle" 
          text-anchor="middle" 
          font-size="32" 
          font-weight="bold" 
          fill="rgba(255,255,255,0.5)" 
          font-family="Arial"
        >
          ${watermarkText}
        </text>
      </svg>
    `);

    // Procesar imagen con marca de agua
    const watermarkedImage = await sharp(Buffer.from(imageBuffer))
      .composite([
        {
          input: watermarkSvg,
          gravity: "southeast" as any,
        },
      ])
      .toBuffer();

    // Subir imagen con marca de agua a S3
    const fileName = `watermarked-${nanoid()}.png`;
    const fileKey = `products/watermarked/${fileName}`;

    const { url } = await storagePut(fileKey, watermarkedImage, "image/png");

    return url;
  } catch (error) {
    console.error("Error adding watermark:", error);
    throw new Error("No se pudo agregar marca de agua a la imagen");
  }
}

/**
 * Procesar múltiples imágenes y agregar marca de agua
 */
export async function addWatermarkToMultipleImages(
  imageUrls: string[],
  watermarkText: string
): Promise<string[]> {
  try {
    const watermarkedUrls = await Promise.all(
      imageUrls.map((url) => addWatermarkToImage(url, watermarkText))
    );

    return watermarkedUrls;
  } catch (error) {
    console.error("Error processing multiple images:", error);
    throw error;
  }
}
