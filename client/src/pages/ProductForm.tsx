import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImageUpload } from "@/components/ImageUpload";
import { trpc } from "@/lib/trpc";
import { Store, Sparkles, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, Redirect, useLocation, useParams } from "wouter";
import { toast } from "sonner";

export default function ProductForm() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const [, setLocation] = useLocation();
  const { isAuthenticated, loading: authLoading } = useAuth();

  
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    benefits: "",
    price: "",
    compareAtPrice: "",
    stock: "0",
    sku: "",
    categoryId: "",
    isActive: "1",
    images: [] as string[],
  });

  const { data: store } = trpc.store.getMine.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: categories } = trpc.category.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: product, isLoading: productLoading } = trpc.product.getById.useQuery(
    { id: parseInt(id || "0") },
    { enabled: isEdit && !!id }
  );

  useEffect(() => {
    if (product && isEdit) {
      setFormData({
        name: product.name,
        slug: product.slug,
        description: product.description || "",
        benefits: product.benefits || "",
        price: (product.price / 100).toString(),
        compareAtPrice: product.compareAtPrice ? (product.compareAtPrice / 100).toString() : "",
        stock: product.stock?.toString() || "0",
        sku: product.sku || "",
        categoryId: product.categoryId?.toString() || "",
        isActive: product.isActive?.toString() || "1",
        images: [],
      });
    }
  }, [product, isEdit]);

  const saveImagesMutation = trpc.product.saveImages.useMutation({
    onError: (error) => {
      toast.error(error.message || "Error al guardar imágenes");
    },
  });

  const createProductMutation = trpc.product.create.useMutation({
    onSuccess: (result) => {
      if (formData.images.length > 0) {
        saveImagesMutation.mutate({
          productId: result.id,
          images: formData.images,
        }, {
          onSuccess: () => {
            toast.success("Producto creado exitosamente");
            setLocation("/dashboard/products");
          },
        });
      } else {
        toast.success("Producto creado exitosamente");
        setLocation("/dashboard/products");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Error al crear producto");
    },
  });

  const updateProductMutation = trpc.product.update.useMutation({
    onSuccess: () => {
      if (formData.images.length > 0 && id) {
        saveImagesMutation.mutate({
          productId: parseInt(id),
          images: formData.images,
        }, {
          onSuccess: () => {
            toast.success("Producto actualizado exitosamente");
            setLocation("/dashboard/products");
          },
        });
      } else {
        toast.success("Producto actualizado exitosamente");
        setLocation("/dashboard/products");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Error al actualizar producto");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.slug || !formData.price) {
      toast.error("Completa los campos obligatorios");
      return;
    }

    const priceInCents = Math.round(parseFloat(formData.price) * 100);
    const compareAtPriceInCents = formData.compareAtPrice 
      ? Math.round(parseFloat(formData.compareAtPrice) * 100)
      : undefined;

    const data = {
      name: formData.name,
      slug: formData.slug,
      description: formData.description || undefined,
      benefits: formData.benefits || undefined,
      price: priceInCents,
      compareAtPrice: compareAtPriceInCents,
      stock: parseInt(formData.stock) || 0,
      sku: formData.sku || undefined,
      categoryId: formData.categoryId ? parseInt(formData.categoryId) : undefined,
      isActive: parseInt(formData.isActive),
    };

    if (isEdit && id) {
      updateProductMutation.mutate({ id: parseInt(id), ...data });
    } else {
      createProductMutation.mutate(data);
    }
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: prev.slug || name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    }));
  };

  const generateDescriptionMutation = trpc.product.generateDescription.useMutation({
    onSuccess: (data) => {
      setFormData(prev => ({ ...prev, description: data.description }));
      toast.success("Descripción generada con IA");
    },
    onError: (error) => {
      toast.error(error.message || "Error al generar descripción");
    },
  });

  const generateDescription = async () => {
    if (!formData.name) {
      toast.error("Ingresa un nombre de producto primero");
      return;
    }

    generateDescriptionMutation.mutate({
      productName: formData.name,
      imageUrl: formData.images[0],
    });
  };

  if (authLoading || (isEdit && productLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !store) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/dashboard/products">
            <Button variant="ghost" size="icon">
              <Store className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="font-bold text-xl">
            {isEdit ? "Editar Producto" : "Nuevo Producto"}
          </h1>
        </div>
      </header>

      <main className="container max-w-3xl py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información Básica</CardTitle>
              <CardDescription>Datos principales del producto</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del Producto *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Ej: Camiseta Polo Azul"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">URL del Producto *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="camiseta-polo-azul"
                  pattern="[a-z0-9-]+"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="description">Descripción</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateDescription}
                    disabled={generateDescriptionMutation.isPending}
                  >
                    {generateDescriptionMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    Generar con IA
                  </Button>
                </div>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe el producto..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="benefits">Beneficios (uno por línea)</Label>
                <Textarea
                  id="benefits"
                  value={formData.benefits}
                  onChange={(e) => setFormData(prev => ({ ...prev, benefits: e.target.value }))}
                  placeholder="Alta calidad&#10;Material resistente&#10;Diseño moderno"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Imágenes</CardTitle>
              <CardDescription>Hasta 5 imágenes del producto</CardDescription>
            </CardHeader>
            <CardContent>
              <ImageUpload
                images={formData.images}
                onChange={(images) => setFormData(prev => ({ ...prev, images }))}
                maxImages={5}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Precio e Inventario</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Precio (COP) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="50000"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="compareAtPrice">Precio Anterior (opcional)</Label>
                  <Input
                    id="compareAtPrice"
                    type="number"
                    step="0.01"
                    value={formData.compareAtPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, compareAtPrice: e.target.value }))}
                    placeholder="70000"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sku">SKU (opcional)</Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                    placeholder="CAM-POL-AZ-001"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="categoryId">Categoría</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, categoryId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="isActive">Estado</Label>
                  <Select
                    value={formData.isActive}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, isActive: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Activo</SelectItem>
                      <SelectItem value="0">Inactivo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Link href="/dashboard/products" className="flex-1">
              <Button type="button" variant="outline" className="w-full">
                Cancelar
              </Button>
            </Link>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={createProductMutation.isPending || updateProductMutation.isPending}
            >
              {createProductMutation.isPending || updateProductMutation.isPending
                ? "Guardando..."
                : isEdit
                ? "Actualizar Producto"
                : "Crear Producto"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
