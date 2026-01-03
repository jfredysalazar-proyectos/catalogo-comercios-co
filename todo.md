# TODO - Catálogo Comercios Colombia

## Fase 1: Autenticación y Registro de Comercios
- [x] Sistema de registro de comercios con datos básicos
- [x] Perfil de comercio con información de contacto
- [x] Generación automática de subdominio basado en nombre del comercio
- [x] Panel de administración para cada comercio
- [x] Sistema de roles (admin del comercio, usuarios compradores)

## Fase 2: Gestión de Productos
- [x] CRUD completo de productos
- [x] Carga de hasta 5 imágenes por producto a S3
- [x] Campos: título, descripción, precio, beneficios
- [x] Sistema de categorías (crear, editar, asignar)
- [x] Gestión de inventario por producto
- [ ] Marca de agua automática en imágenes subidas

## Fase 3: Catálogo Público
- [x] Vista pública del catálogo por subdominio
- [x] Soporte para dominios personalizados
- [x] Personalización de colores del catálogo
- [x] Personalización de encabezados y logo
- [x] Filtrado por categorías
- [x] Búsqueda de productos
- [x] Vista detallada de producto con galería de imágenes

## Fase 4: Sistema de Valoraciones
- [ ] Valoraciones y reseñas de usuarios en productos
- [ ] Sistema de puntuación (estrellas)
- [ ] Moderación de comentarios

## Fase 5: Carrito de Compras
- [x] Agregar productos al carrito
- [x] Modificar cantidades
- [x] Eliminar productos del carrito
- [x] Persistencia del carrito
- [x] Validación de inventario disponible

## Fase 6: Checkout y Pedidos
- [x] Formulario de datos de envío
- [x] Resumen del pedido
- [x] Checkout vía WhatsApp (envío de pedido formateado)
- [ ] Integración con MercadoPago (opcional por comercio)
- [ ] Integración con Wompi (opcional por comercio)
- [ ] Configuración de métodos de envío personalizados
- [ ] Cálculo de costos de envío

## Fase 7: Gestión de Pedidos
- [ ] Dashboard de pedidos para el comercio
- [ ] Estados de pedidos (pendiente, confirmado, enviado, entregado, cancelado)
- [ ] Notificaciones de nuevos pedidos
- [ ] Historial de pedidos para compradores
- [ ] Actualización de estado de pedidos

## Fase 8: IA y Automatización
- [x] Generación de descripciones de productos con IA (imagen + título)
- [x] Sugerencias de categorías automáticas
- [ ] Optimización de títulos de productos

## Fase 9: Configuraciones Avanzadas
- [x] Configuración de métodos de pago por comercio
- [x] Configuración de métodos de envío
- [ ] Configuración de zonas de envío
- [ ] Personalización de mensajes de WhatsApp
- [x] Configuración de marca de agua personalizada

## Fase 10: Testing y Documentación
- [ ] Tests unitarios para funciones críticas
- [ ] Tests de integración para flujos de compra
- [ ] Documentación de uso para comercios
- [ ] Guía de configuración inicial


## Bugs Reportados
- [x] Error en Select.Item con value vacío en formulario de productos
- [x] Falta opción para agregar/editar categorías en el panel de control
- [x] Error 404 al hacer clic en editar producto
- [x] Las imágenes de productos no se muestran en el catálogo
- [x] Las imágenes no se cargan en el catálogo público
- [x] Falta página de detalle de producto con galería de imágenes
- [x] El carrito de compras no se abre al hacer clic
- [x] CRÍTICO: Las imágenes no se cargan en catálogo ni en detalle de producto
