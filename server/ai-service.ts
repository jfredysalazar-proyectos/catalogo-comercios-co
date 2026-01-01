import { invokeLLM } from "./_core/llm";

/**
 * Generar descripción de producto usando IA
 * Recibe el nombre del producto e imagen (opcional) y genera una descripción
 */
export async function generateProductDescription(
  productName: string,
  imageUrl?: string
): Promise<string> {
  try {
    const messages: any[] = [
      {
        role: "system",
        content: `Eres un experto en copywriting para e-commerce. Tu tarea es generar descripciones de productos atractivas, concisas y persuasivas en español. 
        
Las descripciones deben:
- Ser entre 100-200 palabras
- Destacar beneficios y características principales
- Usar lenguaje persuasivo pero honesto
- Incluir llamadas a la acción sutiles
- Ser optimizadas para SEO
- Estar dirigidas a clientes colombianos`,
      },
    ];

    if (imageUrl) {
      messages.push({
        role: "user",
        content: [
          {
            type: "text",
            text: `Genera una descripción atractiva para este producto: "${productName}". Analiza la imagen y crea una descripción que destaque sus características visuales.`,
          },
          {
            type: "image_url",
            image_url: {
              url: imageUrl,
              detail: "high",
            },
          },
        ],
      });
    } else {
      messages.push({
        role: "user",
        content: `Genera una descripción atractiva y persuasiva para un producto llamado: "${productName}". 
        
Crea una descripción que sea:
- Atractiva y profesional
- Destacando beneficios principales
- Optimizada para venta online
- Entre 100-200 palabras`,
      });
    }

    const response = await invokeLLM({ messages });

    if (response.choices && response.choices[0] && response.choices[0].message) {
      const content = response.choices[0].message.content;
      return typeof content === "string" ? content : "";
    }

    return "";
  } catch (error) {
    console.error("Error generating product description:", error);
    throw new Error("No se pudo generar la descripción con IA");
  }
}

/**
 * Generar beneficios de producto usando IA
 */
export async function generateProductBenefits(
  productName: string,
  description: string
): Promise<string> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `Eres un experto en marketing de productos. Tu tarea es generar una lista de beneficios principales de un producto.
          
Los beneficios deben:
- Ser entre 3-5 beneficios principales
- Estar en formato de lista (uno por línea)
- Ser claros, concisos y persuasivos
- Enfocarse en lo que el cliente gana
- Estar en español`,
        },
        {
          role: "user",
          content: `Genera los principales beneficios para el producto: "${productName}"
          
Descripción: ${description}

Devuelve solo los beneficios, uno por línea, sin numeración ni viñetas.`,
        },
      ],
    });

    if (response.choices && response.choices[0] && response.choices[0].message) {
      const content = response.choices[0].message.content;
      return typeof content === "string" ? content : "";
    }

    return "";
  } catch (error) {
    console.error("Error generating product benefits:", error);
    throw new Error("No se pudieron generar los beneficios con IA");
  }
}

/**
 * Generar categoría sugerida para un producto
 */
export async function suggestProductCategory(
  productName: string,
  description: string
): Promise<string> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `Eres un experto en clasificación de productos. Tu tarea es sugerir una categoría apropiada para un producto.
          
Categorías comunes:
- Ropa y Accesorios
- Electrónica
- Hogar y Decoración
- Belleza y Cuidado Personal
- Deportes y Recreación
- Alimentos y Bebidas
- Libros y Medios
- Juguetes y Juegos
- Herramientas y Hardware
- Otros

Responde solo con el nombre de la categoría más apropiada.`,
        },
        {
          role: "user",
          content: `¿Qué categoría es más apropiada para este producto?
          
Nombre: ${productName}
Descripción: ${description}`,
        },
      ],
    });

    if (response.choices && response.choices[0] && response.choices[0].message) {
      const content = response.choices[0].message.content;
      return typeof content === "string" ? content : "Otros";
    }

    return "Otros";
  } catch (error) {
    console.error("Error suggesting product category:", error);
    return "Otros";
  }
}
