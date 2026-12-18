const router = require("express").Router();
const bcrypt = require("bcryptjs");
const auth = require("../middleware/auth");
const User = require("../models/User");

router.use(auth);

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

router.get("/", async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(publicUser(user));
});

router.put("/", async (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ message: "Name and email are required" });
  const taken = await User.findOne({ email: String(email).toLowerCase(), _id: { $ne: req.userId } });
  if (taken) return res.status(409).json({ message: "Email already in use" });
  const user = await User.findByIdAndUpdate(req.userId, { name, email }, { new: true, runValidators: true });
  res.json(publicUser(user));
});

router.put("/password", async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6)
    return res.status(400).json({ message: "New password must be at least 6 characters" });
  const user = await User.findById(req.userId);
  if (!(await bcrypt.compare(currentPassword || "", user.password)))
    return res.status(401).json({ message: "Current password is incorrect" });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: "Password updated" });
});

module.exports = router;
