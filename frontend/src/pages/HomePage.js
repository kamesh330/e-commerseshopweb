import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../App";
import { Button } from "@/components/ui/button";
import { ShoppingBag, User, LogOut, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";

const HomePage = ({ user, setUser }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [selectedCategory]);

  useEffect(() => {
    const handleProductsUpdate = () => {
      fetchProducts();
      fetchCategories();
    };
    window.addEventListener('products-updated', handleProductsUpdate);
    return () => window.removeEventListener('products-updated', handleProductsUpdate);
  }, []);

  const fetchProducts = async () => {
    try {
      const url = selectedCategory ? `/products?category=${selectedCategory}` : "/products";
      const response = await api.get(url);
      setProducts(response.data);
    } catch (error) {
      toast.error("Failed to load products");
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      setCategories(response.data.categories);
    } catch (error) {
      console.error("Failed to load categories");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    toast.success("Logged out successfully");
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center gap-2" data-testid="home-link">
              <ShoppingBag className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Shop it</h1>
            </Link>
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  {user.role === "shopkeeper" && (
                    <Button
                      onClick={() => navigate("/dashboard")}
                      variant="outline"
                      className="rounded-full"
                      data-testid="dashboard-button"
                    >
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      Dashboard
                    </Button>
                  )}
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    <span className="text-sm font-medium">{user.full_name}</span>
                  </div>
                  <Button
                    onClick={handleLogout}
                    variant="ghost"
                    size="sm"
                    className="rounded-full"
                    data-testid="logout-button"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => navigate("/auth")}
                  className="rounded-full bg-primary hover:bg-primary/90"
                  data-testid="login-button"
                >
                  Sign In
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-6" data-testid="hero-title">
              Curated Lifestyle Store
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground max-w-2xl mx-auto">
              Discover handpicked products that elevate your everyday living
            </p>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap gap-3 justify-center mb-12" data-testid="category-filter">
              <Button
                onClick={() => setSelectedCategory(null)}
                variant={selectedCategory === null ? "default" : "outline"}
                className="rounded-full"
                data-testid="category-all"
              >
                All
              </Button>
              {categories.map((category) => (
                <Button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  variant={selectedCategory === category ? "default" : "outline"}
                  className="rounded-full"
                  data-testid={`category-${category.toLowerCase()}`}
                >
                  {category}
                </Button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6" data-testid="product-grid">
            {products.map((product) => {
              const finalPrice = product.price - (product.price * product.discount) / 100;
              return (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group relative overflow-hidden rounded-xl bg-white border border-border/50 hover:border-primary/20 transition-all duration-500 hover:shadow-xl hover:-translate-y-1"
                  data-testid={`product-card-${product.id}`}
                >
                  <div className="aspect-square overflow-hidden bg-secondary">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2">
                      {product.category}
                    </p>
                    <h3 className="text-xl font-semibold mb-3 group-hover:text-accent transition-colors">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold">${finalPrice.toFixed(2)}</span>
                      {product.discount > 0 && (
                        <>
                          <span className="text-sm text-muted-foreground line-through">
                            ${product.price.toFixed(2)}
                          </span>
                          <span className="text-sm font-medium text-accent">
                            {product.discount}% off
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {products.length === 0 && (
            <div className="text-center py-20" data-testid="no-products">
              <p className="text-lg text-muted-foreground">No products available</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;