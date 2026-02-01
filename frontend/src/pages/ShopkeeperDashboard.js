import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../App";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Package, MessageSquare, LogOut } from "lucide-react";
import { toast } from "sonner";

const ShopkeeperDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProducts: 0,
    pendingReviews: 0,
    approvedReviews: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [productsRes, reviewsRes] = await Promise.all([
        api.get("/products"),
        api.get("/reviews"),
      ]);
      setStats({
        totalProducts: productsRes.data.length,
        pendingReviews: reviewsRes.data.filter((r) => r.status === "pending").length,
        approvedReviews: reviewsRes.data.filter((r) => r.status === "approved").length,
      });
    } catch (error) {
      toast.error("Failed to load dashboard stats");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
    toast.success("Logged out successfully");
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center gap-2" data-testid="home-link">
              <ShoppingBag className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Shop it</h1>
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">{user.full_name}</span>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="rounded-full"
                data-testid="logout-button"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4" data-testid="dashboard-title">
            Dashboard
          </h2>
          <p className="text-lg text-muted-foreground">Manage your store and reviews</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl border border-border shadow-sm" data-testid="total-products-card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
                <p className="text-3xl font-bold">{stats.totalProducts}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-border shadow-sm" data-testid="pending-reviews-card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Reviews</p>
                <p className="text-3xl font-bold">{stats.pendingReviews}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-border shadow-sm" data-testid="approved-reviews-card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Approved Reviews</p>
                <p className="text-3xl font-bold">{stats.approvedReviews}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            onClick={() => navigate("/dashboard/products")}
            className="p-8 bg-secondary rounded-xl hover:shadow-lg transition-all cursor-pointer group"
            data-testid="manage-products-card"
          >
            <Package className="w-12 h-12 text-primary mb-4" />
            <h3 className="text-2xl font-bold mb-2 group-hover:text-accent transition-colors">
              Manage Products
            </h3>
            <p className="text-muted-foreground">
              Add, edit, or remove products from your store
            </p>
          </div>

          <div
            onClick={() => navigate("/dashboard/reviews")}
            className="p-8 bg-secondary rounded-xl hover:shadow-lg transition-all cursor-pointer group"
            data-testid="manage-reviews-card"
          >
            <MessageSquare className="w-12 h-12 text-primary mb-4" />
            <h3 className="text-2xl font-bold mb-2 group-hover:text-accent transition-colors">
              Manage Reviews
            </h3>
            <p className="text-muted-foreground">
              Approve or reject customer reviews
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopkeeperDashboard;