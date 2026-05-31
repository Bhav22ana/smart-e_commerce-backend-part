const Cart = require('../models/Cart');
const Product = require('../models/Product');

// ==========================================
// 🛒 1. GET USER CART (WITH AUTOMATIC INITIALIZATION)
// ==========================================
exports.getCart = async (req, res) => {
  try {
    // req.user.id is securely extracted from your JWT authMiddleware validation hook
    let cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
    
    // 🛡️ SELF-HEALING FALLBACK: If no database cart structure exists for this account, create one instantly
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }
    
    res.status(200).json(cart);
  } catch (err) {
    console.error('❌ Error inside getCart controller:', err.message);
    res.status(500).json({ success: false, message: "Server error synchronizing active cart session workspace." });
  }
};

// ==========================================
// ➕ 2. ADD OR INCREMENT ITEM IN CART
// ==========================================
exports.addToCart = async (req, res) => {
  const { productId, quantity } = req.body;
  const targetQuantity = parseInt(quantity, 10) || 1;

  try {
    // 1. Verify the product exists in the system master catalog registry first
    const productExists = await Product.findById(productId);
    if (!productExists) {
      return res.status(404).json({ success: false, message: "Target inventory item not found in catalog listing." });
    }

    // 2. Locate the user's cart or initialize a fresh one if missing
    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }

    // 3. Mathematical matching algorithm: Determine if item is already added
    const itemIndex = cart.items.findIndex(item => item.productId && item.productId.toString() === productId);

    if (itemIndex > -1) {
      // Item is already in the array pool -> Increment the math value count counter safely
      cart.items[itemIndex].quantity += targetQuantity;
    } else {
      // Item is new to this user session basket -> Push a new subdocument mapping node object
      cart.items.push({ productId, quantity: targetQuantity });
    }

    // 4. Commit records permanently to your MongoDB Atlas Cluster
    await cart.save();
    
    // 5. Hydrate the document references right before delivery to match frontend mapping trees
    const populatedCart = await Cart.findById(cart._id).populate('items.productId');
    res.status(200).json(populatedCart);
  } catch (err) {
    console.error('❌ Error inside addToCart controller:', err.message);
    res.status(500).json({ success: false, message: "Error appending item metadata into database reference." });
  }
};

// ==========================================
// 🗑️ 3. REMOVE SINGLE ITEM FROM CART
// ==========================================
exports.removeFromCart = async (req, res) => {
  const { productId } = req.params;

  try {
    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ success: false, message: "No active cart session registry located for this profile context." });
    }

    // Splice array tracking structure to completely prune out the matching productId reference node
    cart.items = cart.items.filter(item => item.productId && item.productId.toString() !== productId);
    
    await cart.save();
    
    const populatedCart = await Cart.findById(cart._id).populate('items.productId');
    res.status(200).json(populatedCart);
  } catch (err) {
    console.error('❌ Error inside removeFromCart controller:', err.message);
    res.status(500).json({ success: false, message: "Could not remove product reference row from database entity tree." });
  }
};

// ==========================================
// 🧹 4. CLEAR ENTIRE CART (USEFUL POST-CHECKOUT SUCCESS)
// ==========================================
exports.clearCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.status(200).json({ success: true, message: "Shopping workspace completely cleared successfully.", items: [] });
  } catch (err) {
    console.error('❌ Error inside clearCart controller:', err.message);
    res.status(500).json({ success: false, message: "Failed to purge database item list nodes cleanly." });
  }
};