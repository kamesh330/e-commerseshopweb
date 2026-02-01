import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "../App";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Star } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const ProductDetailPage = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      toast.error("Failed to load product");
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/products/${id}/reviews`);
      setReviews(response.data);
    } catch (error) {
      console.error("Failed to load reviews");
    }
  };

  const handleSubmitReview = async () => {
    if (!user) {
      toast.error("Please login to submit a review");
      navigate("/auth");
      return;
    }

    if (user.role === "shopkeeper") {
      toast.error("Shopkeepers cannot submit reviews");
      return;
    }

    try {
      await api.post("/reviews", {
        product_id: id,
        rating,
        comment,
      });
      toast.success("Review submitted! Waiting for approval");
      setComment("");
      setRating(5);
      setDialogOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to submit review");
    }
  };

  if (!product) return <div>Loading...</div>;

  const finalPrice = product.price - (product.price * product.discount) / 100;
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center gap-2" data-testid="back-to-home">
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Shop</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-square overflow-hidden rounded-xl bg-secondary" data-testid="product-image">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col" data-testid="product-details">
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-4">
                {product.category}
              </p>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6" data-testid="product-name">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 mb-6">
                <span className="text-4xl font-bold" data-testid="product-price">${finalPrice.toFixed(2)}</span>
                {product.discount > 0 && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm font-medium">
                      {product.discount}% off
                    </span>
                  </>
                )}
              </div>

              <p className="text-base leading-relaxed text-muted-foreground mb-8" data-testid="product-description">
                {product.description}
              </p>

              <div className="flex items-center gap-3 mb-8">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.round(avgRating)
                          ? "fill-accent text-accent"
                          : "text-muted-foreground"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground" data-testid="review-count">
                  {avgRating} ({reviews.length} reviews)
                </span>
              </div>

              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full h-14 rounded-full text-lg font-medium" data-testid="write-review-button">
                    Write a Review
                  </Button>
                </DialogTrigger>
                <DialogContent data-testid="review-dialog">
                  <DialogHeader>
                    <DialogTitle>Write a Review</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            onClick={() => setRating(value)}
                            className="focus:outline-none"
                            data-testid={`rating-${value}`}
                          >
                            <Star
                              className={`w-8 h-8 cursor-pointer transition-colors ${
                                value <= rating
                                  ? "fill-accent text-accent"
                                  : "text-muted-foreground hover:text-accent"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Comment</label>
                      <Textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience with this product..."
                        rows={4}
                        data-testid="review-comment-input"
                      />
                    </div>
                    <Button
                      onClick={handleSubmitReview}
                      className="w-full rounded-full"
                      data-testid="submit-review-button"
                    >
                      Submit Review
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="mt-24">
            <h2 className="text-3xl font-bold mb-8" data-testid="reviews-section">Customer Reviews</h2>
            <div className="space-y-6">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-6 bg-secondary rounded-xl"
                  data-testid={`review-${review.id}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold">{review.user_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    </div>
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
                  </div>
                  <p className="text-base leading-relaxed">{review.comment}</p>
                </div>
              ))}
              {reviews.length === 0 && (
                <p className="text-center text-muted-foreground py-8" data-testid="no-reviews">
                  No reviews yet. Be the first to review this product!
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;