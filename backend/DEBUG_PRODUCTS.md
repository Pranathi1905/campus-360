# Product Creation Debugging Guide

## Issues Found and Fixed:

1. **Variable Name Error**: Fixed `vendorType` to `type` in the vendor creation
2. **Missing Validation**: Added proper field validation
3. **Poor Error Messages**: Improved error responses with detailed information
4. **Missing GET Route**: Added route to get all products

## How to Test Product Creation:

### 1. Test without Authentication (Test Route)
```bash
curl -X POST http://localhost:5000/product/test \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "price": 10.99,
    "description": "A test product",
    "category": "Food",
    "type": "canteen",
    "inStock": true
  }'
```

### 2. Test with Authentication (Main Route)
```bash
curl -X POST http://localhost:5000/product \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Test Product",
    "price": 10.99,
    "description": "A test product",
    "category": "Food",
    "type": "canteen",
    "inStock": true
  }'
```

### 3. Get All Products
```bash
curl http://localhost:5000/product
```

## Required Fields:
- `name` (string, required)
- `price` (number, required, must be > 0)
- `category` (string, required)
- `type` (string, required, must be: 'canteen', 'bookstore', or 'stationery')

## Optional Fields:
- `description` (string, defaults to '')
- `imageUrl` (string, defaults to null)
- `inStock` (boolean, defaults to true)

## Common Issues:

### 1. Authentication Error
**Error**: "Access denied. Only vendors and admins can add products."
**Solution**: Make sure your user has role 'vendor' or 'admin'

### 2. Missing Fields
**Error**: "Missing required fields: name, price, category, and type are required"
**Solution**: Include all required fields in your request

### 3. Invalid Type
**Error**: "Type must be one of: canteen, bookstore, stationery"
**Solution**: Use only the allowed type values

### 4. Invalid Price
**Error**: "Price must be a positive number"
**Solution**: Ensure price is a number greater than 0

### 5. JWT Token Issues
**Error**: "Invalid token" or "Token expired"
**Solution**: 
- Make sure you're logged in
- Check if your token is valid
- Try logging in again to get a fresh token

## Testing Steps:

1. **First, test the API is running:**
   ```bash
   curl http://localhost:5000/
   ```

2. **Test the test route (no auth needed):**
   ```bash
   curl -X POST http://localhost:5000/product/test \
     -H "Content-Type: application/json" \
     -d '{"name":"Test","price":10,"category":"Test","type":"canteen"}'
   ```

3. **If test route works, check your authentication:**
   ```bash
   curl -X POST http://localhost:5000/verify_token \
     -H "Content-Type: application/json" \
     -d '{"token":"YOUR_TOKEN"}'
   ```

4. **Then try the main product creation route**

## Environment Variables Needed:
Make sure you have a `.env` file with:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/campus-360
JWT_SECRET=your_secret_key
```

## Server Logs:
Check your server console for detailed error messages. The improved error handling will show:
- ✅ Success messages
- ❌ Error messages with details
- 📝 Request body logging
