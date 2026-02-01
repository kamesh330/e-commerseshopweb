import requests
import sys
import json
from datetime import datetime

class ECommerceAPITester:
    def __init__(self, base_url="https://estore-plus-7.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.user_token = None
        self.shopkeeper_token = None
        self.test_user_id = None
        self.test_shopkeeper_id = None
        self.test_product_id = None
        self.test_review_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"Response: {response.json()}")
                except:
                    print(f"Response text: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"testuser_{timestamp}@example.com",
            "password": "TestPass123!",
            "full_name": "Test User",
            "role": "user"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'access_token' in response:
            self.user_token = response['access_token']
            self.test_user_id = response['user']['id']
            return True
        return False

    def test_shopkeeper_registration(self):
        """Test shopkeeper registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        shopkeeper_data = {
            "email": f"shopkeeper_{timestamp}@example.com",
            "password": "TestPass123!",
            "full_name": "Test Shopkeeper",
            "role": "shopkeeper"
        }
        
        success, response = self.run_test(
            "Shopkeeper Registration",
            "POST",
            "auth/register",
            200,
            data=shopkeeper_data
        )
        
        if success and 'access_token' in response:
            self.shopkeeper_token = response['access_token']
            self.test_shopkeeper_id = response['user']['id']
            return True
        return False

    def test_user_login(self):
        """Test user login"""
        login_data = {
            "email": f"testuser_{datetime.now().strftime('%H%M%S')}@example.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Login (with non-existent user)",
            "POST",
            "auth/login",
            401,
            data=login_data
        )
        return success

    def test_get_current_user(self):
        """Test get current user endpoint"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200,
            token=self.user_token
        )
        return success

    def test_create_product_unauthorized(self):
        """Test creating product without shopkeeper role"""
        product_data = {
            "name": "Test Product",
            "description": "A test product",
            "price": 99.99,
            "discount": 10,
            "category": "Electronics",
            "image": "https://example.com/image.jpg"
        }
        
        success, response = self.run_test(
            "Create Product (Unauthorized - User Role)",
            "POST",
            "products",
            403,
            data=product_data,
            token=self.user_token
        )
        return success

    def test_create_product(self):
        """Test creating product with shopkeeper role"""
        product_data = {
            "name": "Test Product",
            "description": "A high-quality test product for testing purposes",
            "price": 99.99,
            "discount": 10,
            "category": "Electronics",
            "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
        }
        
        success, response = self.run_test(
            "Create Product (Authorized - Shopkeeper)",
            "POST",
            "products",
            200,
            data=product_data,
            token=self.shopkeeper_token
        )
        
        if success and 'id' in response:
            self.test_product_id = response['id']
            return True
        return False

    def test_get_products(self):
        """Test getting all products"""
        success, response = self.run_test(
            "Get All Products",
            "GET",
            "products",
            200
        )
        return success

    def test_get_product_by_id(self):
        """Test getting product by ID"""
        if not self.test_product_id:
            print("❌ Skipping - No test product ID available")
            return False
            
        success, response = self.run_test(
            "Get Product by ID",
            "GET",
            f"products/{self.test_product_id}",
            200
        )
        return success

    def test_update_product(self):
        """Test updating product"""
        if not self.test_product_id:
            print("❌ Skipping - No test product ID available")
            return False
            
        update_data = {
            "name": "Updated Test Product",
            "price": 89.99
        }
        
        success, response = self.run_test(
            "Update Product",
            "PUT",
            f"products/{self.test_product_id}",
            200,
            data=update_data,
            token=self.shopkeeper_token
        )
        return success

    def test_get_categories(self):
        """Test getting categories"""
        success, response = self.run_test(
            "Get Categories",
            "GET",
            "categories",
            200
        )
        return success

    def test_create_review(self):
        """Test creating a review"""
        if not self.test_product_id:
            print("❌ Skipping - No test product ID available")
            return False
            
        review_data = {
            "product_id": self.test_product_id,
            "rating": 5,
            "comment": "Great product! Highly recommended."
        }
        
        success, response = self.run_test(
            "Create Review",
            "POST",
            "reviews",
            200,
            data=review_data,
            token=self.user_token
        )
        
        if success and 'id' in response:
            self.test_review_id = response['id']
            return True
        return False

    def test_get_product_reviews(self):
        """Test getting product reviews"""
        if not self.test_product_id:
            print("❌ Skipping - No test product ID available")
            return False
            
        success, response = self.run_test(
            "Get Product Reviews (Public)",
            "GET",
            f"products/{self.test_product_id}/reviews",
            200
        )
        return success

    def test_get_all_reviews_shopkeeper(self):
        """Test getting all reviews as shopkeeper"""
        success, response = self.run_test(
            "Get All Reviews (Shopkeeper)",
            "GET",
            "reviews",
            200,
            token=self.shopkeeper_token
        )
        return success

    def test_get_all_reviews_unauthorized(self):
        """Test getting all reviews as regular user (should fail)"""
        success, response = self.run_test(
            "Get All Reviews (Unauthorized - User)",
            "GET",
            "reviews",
            403,
            token=self.user_token
        )
        return success

    def test_approve_review(self):
        """Test approving a review"""
        if not self.test_review_id:
            print("❌ Skipping - No test review ID available")
            return False
            
        status_data = {"status": "approved"}
        
        success, response = self.run_test(
            "Approve Review",
            "PATCH",
            f"reviews/{self.test_review_id}/status",
            200,
            data=status_data,
            token=self.shopkeeper_token
        )
        return success

    def test_reject_review(self):
        """Test rejecting a review (create another review first)"""
        if not self.test_product_id:
            print("❌ Skipping - No test product ID available")
            return False
            
        # Create another review to reject
        review_data = {
            "product_id": self.test_product_id,
            "rating": 2,
            "comment": "Not satisfied with this product."
        }
        
        # First create a second user
        timestamp = datetime.now().strftime('%H%M%S%f')
        user_data = {
            "email": f"testuser2_{timestamp}@example.com",
            "password": "TestPass123!",
            "full_name": "Test User 2",
            "role": "user"
        }
        
        success, response = self.run_test(
            "Create Second User for Review Test",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if not success:
            return False
            
        user2_token = response['access_token']
        
        # Create review with second user
        success, response = self.run_test(
            "Create Second Review",
            "POST",
            "reviews",
            200,
            data=review_data,
            token=user2_token
        )
        
        if not success:
            return False
            
        review2_id = response['id']
        
        # Now reject the review
        status_data = {"status": "rejected"}
        
        success, response = self.run_test(
            "Reject Review",
            "PATCH",
            f"reviews/{review2_id}/status",
            200,
            data=status_data,
            token=self.shopkeeper_token
        )
        return success

    def test_duplicate_review(self):
        """Test creating duplicate review (should fail)"""
        if not self.test_product_id:
            print("❌ Skipping - No test product ID available")
            return False
            
        review_data = {
            "product_id": self.test_product_id,
            "rating": 4,
            "comment": "Another review from same user."
        }
        
        success, response = self.run_test(
            "Create Duplicate Review (Should Fail)",
            "POST",
            "reviews",
            400,
            data=review_data,
            token=self.user_token
        )
        return success

    def test_delete_product(self):
        """Test deleting product"""
        if not self.test_product_id:
            print("❌ Skipping - No test product ID available")
            return False
            
        success, response = self.run_test(
            "Delete Product",
            "DELETE",
            f"products/{self.test_product_id}",
            200,
            token=self.shopkeeper_token
        )
        return success

    def test_get_deleted_product(self):
        """Test getting deleted product (should fail)"""
        if not self.test_product_id:
            print("❌ Skipping - No test product ID available")
            return False
            
        success, response = self.run_test(
            "Get Deleted Product (Should Fail)",
            "GET",
            f"products/{self.test_product_id}",
            404
        )
        return success

def main():
    print("🚀 Starting E-Commerce API Testing...")
    tester = ECommerceAPITester()
    
    # Test sequence
    test_results = []
    
    # Authentication Tests
    test_results.append(("User Registration", tester.test_user_registration()))
    test_results.append(("Shopkeeper Registration", tester.test_shopkeeper_registration()))
    test_results.append(("User Login (Invalid)", tester.test_user_login()))
    test_results.append(("Get Current User", tester.test_get_current_user()))
    
    # Product Tests
    test_results.append(("Create Product (Unauthorized)", tester.test_create_product_unauthorized()))
    test_results.append(("Create Product (Authorized)", tester.test_create_product()))
    test_results.append(("Get All Products", tester.test_get_products()))
    test_results.append(("Get Product by ID", tester.test_get_product_by_id()))
    test_results.append(("Update Product", tester.test_update_product()))
    test_results.append(("Get Categories", tester.test_get_categories()))
    
    # Review Tests
    test_results.append(("Create Review", tester.test_create_review()))
    test_results.append(("Get Product Reviews", tester.test_get_product_reviews()))
    test_results.append(("Get All Reviews (Shopkeeper)", tester.test_get_all_reviews_shopkeeper()))
    test_results.append(("Get All Reviews (Unauthorized)", tester.test_get_all_reviews_unauthorized()))
    test_results.append(("Approve Review", tester.test_approve_review()))
    test_results.append(("Reject Review", tester.test_reject_review()))
    test_results.append(("Duplicate Review (Should Fail)", tester.test_duplicate_review()))
    
    # Cleanup Tests
    test_results.append(("Delete Product", tester.test_delete_product()))
    test_results.append(("Get Deleted Product (Should Fail)", tester.test_get_deleted_product()))
    
    # Print results summary
    print(f"\n📊 Test Results Summary:")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    failed_tests = [name for name, result in test_results if not result]
    if failed_tests:
        print(f"\n❌ Failed tests:")
        for test_name in failed_tests:
            print(f"  - {test_name}")
    else:
        print(f"\n✅ All tests passed!")
    
    success_rate = (tester.tests_passed / tester.tests_run) * 100 if tester.tests_run > 0 else 0
    print(f"Success rate: {success_rate:.1f}%")
    
    return 0 if success_rate >= 80 else 1

if __name__ == "__main__":
    sys.exit(main())