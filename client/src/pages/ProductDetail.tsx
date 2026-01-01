import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { ShoppingCart, ChevronLeft, ChevronRight, Phone, Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { useParams, Link, Redirect } from "wouter";
import { toast } from "sonner";

export default function ProductDetail() {
  const { slug, productId } = useParams<{ slug: string; productId: string }>();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const { data: store, isLoading: storeLoading } = trpc.store.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );

  const { data: product, isLoading: productLoading } = trpc.product.getById.useQuery(
    { id: parseInt(productId || "0") },
    { enabled: !!productId }
  );

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(cents / 100);
  };

  const handleAddToCart = () => {
    if (quantity > 0) {
      toast.success(`${quantity} ${quantity === 1 ? 'producto' : 'productos'} agregado al carrito`);
      setQuantity(1);
    }
  };

  if (storeLoading || productLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!store || !product) {
    return <Redirect to={`/${slug}`} />;
  }

  const images = product.images || [];
  const currentImage = images.length > 0 ? images[selectedImageIndex]?.url : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header 
        className="border-b py-6 px-4"
        style={{
          backgroundColor: store.primaryColor || "#3b82f6",
          color: "white"
        }}
      >
        <div className="container max-w-6xl mx-auto flex items-center justify-between">
          <Link href={`/${slug}`}>
            <Button variant="ghost" className="text-white hover:bg-white/20">
              <ChevronLeft className="h-5 w-5 mr-2" />
              Volver al catálogo
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">{store.name}</h1>
          <div className="w-32"></div>
        </div>
      </header>

      <main className="container max-w-6xl mx-auto py-8 px-4">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Galería de imágenes */}
          <div className="space-y-4">
            <div className="aspect-square bg-muted rounded-lg overflow-hidden flex items-center justify-center">
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-muted-foreground text-center">
                  <p>Sin imagen</p>
                </div>
              )}
            </div>

            {/* Miniaturas */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIndex === index
                        ? 'border-primary'
                        : 'border-transparent hover:border-muted-foreground'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Navegación de imágenes */}
            {images.length > 1 && (
              <div className="flex gap-2 justify-center">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setSelectedImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="flex items-center text-sm text-muted-foreground">
                  {selectedImageIndex + 1} / {images.length}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setSelectedImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Información del producto */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
              <p className="text-muted-foreground text-lg">{product.description}</p>
            </div>

            {/* Precio */}
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{formatPrice(product.price)}</span>
                {product.compareAtPrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </div>
              {product.stock && product.stock > 0 && (
                <p className="text-sm text-green-600">En stock: {product.stock} unidades</p>
              )}
              {product.stock === 0 && (
                <p className="text-sm text-destructive">Agotado</p>
              )}
            </div>

            {/* Beneficios */}
            {product.benefits && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4">Beneficios</h3>
                  <ul className="space-y-2">
                    {product.benefits.split('\n').map((benefit, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-primary">✓</span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Cantidad y agregar al carrito */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium">Cantidad:</label>
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    −
                  </Button>
                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 border-0 text-center"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </Button>
                </div>
              </div>

              <Button
                className="w-full h-12 text-lg"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Agregar al Carrito
              </Button>
            </div>

            {/* Información del comercio */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Contacta al vendedor</h3>
                <div className="space-y-3">
                  {store.whatsapp && (
                    <a
                      href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-2 rounded hover:bg-muted transition-colors"
                    >
                      <Phone className="h-5 w-5 text-primary" />
                      <span>{store.whatsapp}</span>
                    </a>
                  )}
                  {store.email && (
                    <a
                      href={`mailto:${store.email}`}
                      className="flex items-center gap-3 p-2 rounded hover:bg-muted transition-colors"
                    >
                      <Mail className="h-5 w-5 text-primary" />
                      <span>{store.email}</span>
                    </a>
                  )}
                  {store.address && (
                    <div className="flex items-start gap-3 p-2 rounded">
                      <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{store.address}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 px-4 mt-12">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center text-muted-foreground">
            <p>&copy; 2024 {store.name}. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
