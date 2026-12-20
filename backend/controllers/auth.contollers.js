import { getToken } from "../config/token.js";
import bcrypt from "bcrypt";
import UserModel from "../models/User.Models.js";

export const GoogleRegister = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    let user = await UserModel.findOne({
      email: normalizedEmail,
    });

    if (user) {
      return res.status(409).json({
        message: "Account already exists. Please login.",
      });
    }

    user = await UserModel.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone || "",
    });

    const token = await getToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      message: "Google account created successfully",
      user,
    });
  } catch (error) {
    console.error("Google register error:", error);

    return res.status(500).json({
      message: "Google registration failed",
    });
  }
};

export const GoogleLogin = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await UserModel.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const token = await getToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
      user,
    });
  } catch (error) {
    console.error("Google login error:", error);

    return res.status(500).json({
      message: "Google login error",
    });
  }
};

export const Register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    let user = await UserModel.findOne({
      email: normalizedEmail,
    });

    if (user) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    user = await UserModel.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      password: hashPassword,
    });

    const token = await getToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      message: "Account created successfully",
      user,
    });
  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      message: "Registration failed",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await UserModel.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        message: "User account not found. Please register first",
      });
    }

    if (!user.password) {
      return res.status(400).json({
        message: "Please use Google login for this account",
      });
    }

    const matchPassword = await bcrypt.compare(password, user.password);

    if (!matchPassword) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    const token = await getToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
      user,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      message: "Logout error",
    });
  }
};

export const updateTheme = async (req, res) => {
  try {
    const userId = req.userId;
    const { theme } = req.body;

    if (!["light", "dark"].includes(theme)) {
      return res.status(400).json({
        success: false,
        message: "Invalid theme value",
      });
    }

    const user = await UserModel.findByIdAndUpdate(
      userId,
      { theme },
      { new: true },
    ).select("theme");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Theme updated",
      theme: user.theme,
    });
  } catch (error) {
    console.error("Theme update error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
