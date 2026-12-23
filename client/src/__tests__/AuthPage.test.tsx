import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { AuthPage } from "../pages/AuthPage";
import { AuthProvider } from "../context/AuthContext";
import { BrowserRouter } from "react-router-dom";

describe("AuthPage Component", () => {
  const renderAuthPage = () => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          <AuthPage />
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it("renders login form by default", () => {
    renderAuthPage();

    expect(screen.getByRole("tab", { name: "Log In" })).toHaveClass("active");
    expect(screen.getByPlaceholderText("name@example.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("••••••••")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log In" })).toBeInTheDocument();
  });

  it("switches to Sign Up tab and reveals Full Name input", () => {
    renderAuthPage();

    const signUpTab = screen.getByRole("tab", { name: "Sign Up" });
    fireEvent.click(signUpTab);

    expect(signUpTab).toHaveClass("active");
    expect(screen.getByPlaceholderText("John Doe")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create Account" })).toBeInTheDocument();
  });

  it("validates empty submission and shows error message", async () => {
    try {
      renderAuthPage();

      const submitBtn = screen.getByRole("button", { name: "Log In" });
      fireEvent.click(submitBtn);

      const alertElement = await screen.findByRole("alert");
      expect(alertElement).toBeInTheDocument();
      expect(screen.getByText("Please fill in all required fields.")).toBeInTheDocument();
    } catch (err) {
      throw err;
    }
  });
});
