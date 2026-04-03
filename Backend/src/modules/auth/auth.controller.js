// src/modules/auth/auth.controller.js
import { sendSuccess } from "../../utils/response.js";
import * as authService from "./auth.service.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  // Cross-origin frontend/backend in production requires SameSite=None + Secure
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
};

export const register = async (req, res, next) => {
  try {
    const user = await authService.register(req.body);
    sendSuccess(res, { user }, 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.login(
      req.body,
    );
    res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);
    sendSuccess(res, { user, accessToken });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { accessToken, refreshToken } = await authService.refresh(
      req.cookies.refreshToken,
    );
    res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);
    sendSuccess(res, { accessToken });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logout(req.cookies.refreshToken);
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });
    sendSuccess(res, { message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
};
