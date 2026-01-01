import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Store, Plus, Edit, Trash2, Package } from "lucide-react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";

export default function Products() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { data: store } = trpc.store.getMine.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: products, isLoading, refetch } = trpc.product.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const deleteProductMutation = trpc.product.delete.useMutation({
    onSuccess: () => {
      toast.success("Producto eliminado");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Error al eliminar producto");
    },
  });

  const handleDelete = (id: number, name: string) => {
    if (confirm(`¿Eliminar el producto "${name}"?`)) {
      deleteProductMutation.mutate({ id });
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !store) {
    return <Redirect to="/" />;
  }

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(cents / 100);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <Store className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="font-bold text-xl">Productos</h1>
          </div>
          <Link href="/dashboard/products/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Producto
            </Button>
          </Link>
        </div>
      </header>

      <main className="container py-8">
        {!products || products.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent className="flex flex-col items-center gap-4">
              <Package className="h-16 w-16 text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold mb-2">No hay productos</h3>
                <p className="text-muted-foreground mb-4">
                  Comienza agregando tu primer producto al catálogo
                </p>
                <Link href="/dashboard/products/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Primer Producto
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              // Obtener la primera imagen del producto
              const firstImage = product.images && product.images.length > 0 ? product.images[0]?.url : null;
              
              return (
              <Card key={product.id} className="overflow-hidden">
                <div className="aspect-square bg-muted relative overflow-hidden">
                  {product.isActive === 0 && (
                    <div className="absolute top-2 right-2 px-2 py-1 bg-destructive text-destructive-foreground text-xs rounded z-10">
                      Inactivo
                    </div>
                  )}
                  {firstImage ? (
                    <img 
                      src={firstImage} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Package className="h-16 w-16" />
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="line-clamp-1">{product.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {product.description || "Sin descripción"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
                      <p className="text-sm text-muted-foreground">
                        Stock: {product.stock || 0}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/products/${product.id}/edit`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(product.id, product.name)}
                      disabled={deleteProductMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
