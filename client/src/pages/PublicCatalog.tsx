import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { ShoppingCart, Search, Phone, Mail, MapPin, Package } from "lucide-react";
import { useState } from "react";
import { useParams, Link } from "wouter";
import { toast } from "sonner";

export default function PublicCatalog() {
  const { slug } = useParams<{ slug: string }>();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<{ productId: number; quantity: number }[]>([]);

  const { data: store, isLoading: storeLoading } = trpc.store.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );

  const { data: products, isLoading: productsLoading } = trpc.product.list.useQuery(undefined, {
    enabled: !!store,
  });

  if (storeLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Catálogo no encontrado</CardTitle>
            <CardDescription>
              El catálogo que buscas no existe o ha sido eliminado.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const filteredProducts = products?.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.categoryId === selectedCategory;
    return matchesSearch && matchesCategory && product.isActive === 1;
  }) || [];

  const handleAddToCart = (productId: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId);
      if (existing) {
        return prev.map(item =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
    toast.success("Producto agregado al carrito");
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(cents / 100);
  };

  const cartTotal = cart.reduce((total, item) => {
    const product = products?.find(p => p.id === item.productId);
    return total + (product?.price || 0) * item.quantity;
  }, 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header 
        className="border-b py-8 px-4"
        style={{
          backgroundColor: store.primaryColor || "#3b82f6",
          color: "white"
        }}
      >
        <div className="container max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              {store.logo && (
                <img
                  src={store.logo}
                  alt={store.name}
                  className="h-12 mb-2 rounded"
                />
              )}
              <h1 className="text-4xl font-bold">{store.name}</h1>
              {store.description && (
                <p className="mt-2 text-white/80">{store.description}</p>
              )}
            </div>
            <div className="text-right">
              <div className="flex items-center gap-4 justify-end">
                {store.whatsapp && (
                  <a
                    href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:opacity-80 transition"
                  >
                    <Phone className="h-5 w-5" />
                    <span>{store.whatsapp}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {store.headerBanner && (
            <img
              src={store.headerBanner}
              alt="Banner"
              className="w-full h-32 object-cover rounded-lg"
            />
          )}
        </div>
      </header>

      {/* Search and Filter */}
      <div className="border-b py-4 px-4 bg-card">
        <div className="container max-w-6xl mx-auto space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {cart.length > 0 && (
              <Link href={`/${slug}/cart`}>
                <Button className="gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Carrito ({cart.length})
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container max-w-6xl mx-auto py-8 px-4">
        {productsLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-muted-foreground">No se encontraron productos</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const firstImage = product.images && product.images.length > 0 ? product.images[0]?.url : null;
              return (
              <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <Link href={`/${slug}/product/${product.id}`}>
                  <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
                    {firstImage ? (
                      <img
                        src={firstImage}
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="text-muted-foreground flex items-center justify-center">
                        <Package className="h-16 w-16" />
                      </div>
                    )}
                  </div>
                </Link>
                <CardHeader>
                  <Link href={`/${slug}/product/${product.id}`}>
                    <CardTitle className="line-clamp-2 hover:text-primary transition-colors">{product.name}</CardTitle>
                  </Link>
                  <CardDescription className="line-clamp-2">
                    {product.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {product.benefits && (
                    <div className="text-sm">
                      <p className="font-semibold mb-2">Beneficios:</p>
                      <ul className="space-y-1 text-muted-foreground">
                        {product.benefits.split('\n').map((benefit, i) => (
                          <li key={i}>• {benefit}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
                      {product.compareAtPrice && (
                        <p className="text-sm text-muted-foreground line-through">
                          {formatPrice(product.compareAtPrice)}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => handleAddToCart(product.id)}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Agregar al Carrito
                  </Button>
                </CardContent>
              </Card>
            );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t py-8 px-4 mt-12">
        <div className="container max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-semibold mb-4">Contacto</h3>
              {store.email && (
                <p className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Mail className="h-4 w-4" />
                  {store.email}
                </p>
              )}
              {store.phone && (
                <p className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Phone className="h-4 w-4" />
                  {store.phone}
                </p>
              )}
              {store.address && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {store.address}
                </p>
              )}
            </div>
          </div>
          <div className="border-t pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 {store.name}. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
