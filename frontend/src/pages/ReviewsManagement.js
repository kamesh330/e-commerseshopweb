import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../App";
import { Button } from "@/components/ui/button";
import { ShoppingBag, ArrowLeft, Star, Check, X, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ReviewsManagement = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await api.get("/reviews");
      setReviews(response.data);
    } catch (error) {
      toast.error("Failed to load reviews");
    }
  };

  const handleStatusUpdate = async (reviewId, status) => {
    try {
      await api.patch(`/reviews/${reviewId}/status`, { status });
      toast.success(`Review ${status}!`);
      fetchReviews();
    } catch (error) {
      toast.error("Failed to update review status");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
    toast.success("Logged out successfully");
  };

  const filteredReviews = reviews.filter((review) => {
    if (filter === "all") return true;
    return review.status === filter;
  });

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center gap-2" data-testid="home-link">
                <ShoppingBag className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-bold tracking-tight">Shop it</h1>
              </Link>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                data-testid="back-to-dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
                Dashboard
              </Link>
            </div>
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
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4" data-testid="reviews-title">
            Reviews Management
          </h2>
          <p className="text-lg text-muted-foreground">Moderate customer reviews</p>
        </div>

        <Tabs value={filter} onValueChange={setFilter} className="mb-8" data-testid="reviews-filter">
          <TabsList>
            <TabsTrigger value="all" data-testid="filter-all">All ({reviews.length})</TabsTrigger>
            <TabsTrigger value="pending" data-testid="filter-pending">
              Pending ({reviews.filter((r) => r.status === "pending").length})
            </TabsTrigger>
            <TabsTrigger value="approved" data-testid="filter-approved">
              Approved ({reviews.filter((r) => r.status === "approved").length})
            </TabsTrigger>
            <TabsTrigger value="rejected" data-testid="filter-rejected">
              Rejected ({reviews.filter((r) => r.status === "rejected").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-4" data-testid="reviews-list">
          {filteredReviews.map((review) => (
            <div
              key={review.id}
              className="bg-white p-6 rounded-xl border border-border"
              data-testid={`review-item-${review.id}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="font-semibold">{review.user_name}</span>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating
                              ? "fill-accent text-accent"
                              : "text-muted-foreground"
                          }`}
                        />
                      ))}
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        review.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : review.status === "approved"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                      data-testid={`review-status-${review.id}`}
                    >
                      {review.status}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-2">
                    Product ID: {review.product_id}
                  </p>
                  <p className="text-base leading-relaxed">{review.comment}</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    {new Date(review.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  {review.status !== "approved" && (
                    <Button
                      onClick={() => handleStatusUpdate(review.id, "approved")}
                      variant="outline"
                      size="sm"
                      className="rounded-full bg-green-50 text-green-600 hover:bg-green-100 border-green-200"
                      data-testid={`approve-review-${review.id}`}
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Approve
                    </Button>
                  )}
                  {review.status !== "rejected" && (
                    <Button
                      onClick={() => handleStatusUpdate(review.id, "rejected")}
                      variant="outline"
                      size="sm"
                      className="rounded-full bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
                      data-testid={`reject-review-${review.id}`}
                    >
                      <X className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredReviews.length === 0 && (
          <div className="text-center py-20" data-testid="no-reviews">
            <p className="text-lg text-muted-foreground">
              No {filter !== "all" ? filter : ""} reviews found
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewsManagement;