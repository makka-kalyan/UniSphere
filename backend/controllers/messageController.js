import Conversation from "../models/Conversation.model.js";
import Message from "../models/message.model.js";
import UserModel from "../models/User.Models.js";
import { getReciverSocketId, io } from "../socket.js";
import mongoose from "mongoose";
import uploadOnCloudinary from "../config/cloudinary.js";

// Validate user IDs
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// SEND MESSAGE
export const sendMessage = async (req, res) => {
  try {
    const sender = req.userId;
    const { receiver } = req.params;
    const message =
      typeof req.body.message === "string" ? req.body.message.trim() : "";

    if (!isValidId(sender) || !isValidId(receiver)) {
      return res.status(400).json({
        success: false,
        msg: "Invalid sender or receiver ID",
      });
    }

    if (sender.toString() === receiver.toString()) {
      return res.status(400).json({
        success: false,
        msg: "You cannot message yourself",
      });
    }

    if (!message && !req.file) {
      return res.status(400).json({
        success: false,
        msg: "Message or image is required",
      });
    }

    const receiverExists = await UserModel.exists({ _id: receiver });

    if (!receiverExists) {
      return res.status(404).json({
        success: false,
        msg: "Receiver not found",
      });
    }

    let image = "";

    if (req.file) {
      try {
        image = await uploadOnCloudinary(req.file.path);

        if (!image) {
          return res.status(400).json({
            success: false,
            msg: "Image upload failed",
          });
        }
      } catch (uploadError) {
        console.error("Image upload error:", uploadError);
        return res.status(400).json({
          success: false,
          msg: "Failed to upload image",
        });
      }
    }

    const senderId = new mongoose.Types.ObjectId(sender);
    const receiverId = new mongoose.Types.ObjectId(receiver);

    // Find only a one-to-one conversation
    let conversation = await Conversation.findOne({
      participants: {
        $size: 2,
        $all: [senderId, receiverId],
      },
    });

    const newMessage = await Message.create({
      sender: senderId,
      receiver: receiverId,
      message,
      image,
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
        messages: [newMessage._id],
      });
    } else {
      conversation.messages.push(newMessage._id);
      await conversation.save();
    }

    // Notify receiver through Socket.IO
    const receiverSocketId = getReciverSocketId(receiver);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    return res.status(201).json(newMessage);
  } catch (error) {
    console.error("Send message error:", error);

    return res.status(500).json({
      success: false,
      msg: "Failed to send message",
    });
  }
};

// GET MESSAGES
export const getMessage = async (req, res) => {
  try {
    const sender = req.userId;
    const { receiver } = req.params;

    if (!isValidId(sender) || !isValidId(receiver)) {
      return res.status(400).json({
        success: false,
        msg: "Invalid user ID",
      });
    }

    if (sender.toString() === receiver.toString()) {
      return res.status(400).json({
        success: false,
        msg: "Invalid conversation",
      });
    }

    const conversation = await Conversation.findOne({
      participants: {
        $size: 2,
        $all: [sender, receiver],
      },
    }).populate({
      path: "messages",
      options: { sort: { createdAt: 1 } },
    });

    if (!conversation) {
      return res.status(200).json({
        success: true,
        messages: [],
      });
    }

    return res.status(200).json({
      success: true,
      messages: conversation.messages,
    });
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      msg: "Failed to fetch messages",
    });
  }
};

// GET CONVERSATIONS
export const getConversations = async (req, res) => {
  try {
    const userId = req.userId;

    if (!isValidId(userId)) {
      return res.status(400).json({
        success: false,
        msg: "Invalid user ID",
      });
    }

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate({
        path: "participants",
        select: "name ProfileImage",
      })
      .populate({
        path: "messages",
        options: {
          sort: { createdAt: -1 },
          limit: 1,
        },
        select: "message image sender receiver createdAt",
      })
      .sort({ updatedAt: -1 });

    const conversationUsers = conversations
      .map((conv) => {
        // Only show one-to-one conversations
        if (conv.participants?.length !== 2) return null;

        const otherUser = conv.participants.find(
          (participant) => participant?._id?.toString() !== userId.toString(),
        );

        if (!otherUser) return null;

        const lastMessage = conv.messages?.[0] || null;

        return {
          _id: otherUser._id,
          name: otherUser.name,
          profileImage: otherUser.ProfileImage || "",
          lastMessage:
            lastMessage?.message || (lastMessage?.image ? "Image" : ""),
          lastMessageAt: lastMessage?.createdAt || conv.updatedAt,
          conversationId: conv._id,
        };
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));

    return res.status(200).json({
      success: true,
      conversationUsers,
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      success: false,
      msg: "Failed to fetch conversations",
    });
  }
};

// GET ALL USERS
export const getAllUsers = async (req, res) => {
  try {
    const userId = req.userId;

    if (!isValidId(userId)) {
      return res.status(400).json({
        success: false,
        msg: "Invalid user ID",
      });
    }

    const users = await UserModel.find({
      _id: { $ne: userId },
    })
      .select("name ProfileImage")
      .sort({ name: 1 });

    const allUsers = users.map((user) => ({
      _id: user._id,
      name: user.name,
      profileImage: user.ProfileImage || "",
    }));

    return res.status(200).json({
      success: true,
      users: allUsers,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      msg: "Failed to fetch users",
    });
  }
};
