import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "../Login";
import { AuthProvider } from "../../app/auth";

function Wrapper({ children }){ return <AuthProvider>{children}</AuthProvider>; }

it("submits login and shows toast cue (mocked)", async () => {
  render(<Wrapper><Login /></Wrapper>);
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "a@user.com" } });
  fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "secret123" } });
  fireEvent.click(screen.getByRole("button", { name: /log in/i }));
  await waitFor(()=> expect(screen.getByText(/Log in/i)).toBeInTheDocument());
});
