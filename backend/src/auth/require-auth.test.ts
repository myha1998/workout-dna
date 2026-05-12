import { describe, it, expect, vi, beforeEach } from "vitest";
import jwt from "jsonwebtoken";
import { requireAuth } from "./require-auth.js";

vi.mock("jsonwebtoken", () => ({
  default: {
    verify: vi.fn(),
  },
}));

describe("requireAuth middleware", () => {
  let mockReq: any;
  let mockRes: any;
  let mockNext: any;

  beforeEach(() => {
    mockReq = {
      header: vi.fn(),
    };
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    mockNext = vi.fn();
    vi.clearAllMocks();
  });

  it("should return 401 if no authorization header", () => {
    mockReq.header.mockReturnValue(undefined);

    requireAuth(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: { code: "AUTH_TOKEN_MISSING", message: "Missing bearer access token." },
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("should return 401 if authorization header does not start with Bearer", () => {
    mockReq.header.mockReturnValue("Basic some-token");

    requireAuth(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("should return 401 if token is invalid", () => {
    mockReq.header.mockReturnValue("Bearer invalid-token");
    (jwt.verify as any).mockImplementation(() => {
      throw new Error("Invalid token");
    });

    requireAuth(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: { code: "AUTH_TOKEN_INVALID", message: "Invalid or expired access token." },
    });
  });

  it("should return 401 if token type is not access", () => {
    mockReq.header.mockReturnValue("Bearer valid-token");
    const payload = { sub: "123e4567-e89b-12d3-a456-426614174000", type: "refresh" };
    (jwt.verify as any).mockReturnValue(payload);

    requireAuth(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockNext).not.toHaveBeenCalled();
  });
});

describe("Bearer token extraction logic", () => {
  // Test the logic inline since the function is not exported
  function extractBearerToken(header: string | undefined) {
    if (!header?.startsWith("Bearer ")) {
      return null;
    }
    return header.slice("Bearer ".length).trim();
  }

  it("should extract token from valid Bearer header", () => {
    const result = extractBearerToken("Bearer abc123");
    expect(result).toBe("abc123");
  });

  it("should return null for non-Bearer header", () => {
    const result = extractBearerToken("Basic abc123");
    expect(result).toBeNull();
  });

  it("should return null for undefined", () => {
    const result = extractBearerToken(undefined);
    expect(result).toBeNull();
  });

  it("should trim whitespace from token", () => {
    const result = extractBearerToken("Bearer  abc123  ");
    expect(result).toBe("abc123");
  });
});