export const metadata = {
  title: "Axiom Bot Dashboard",
  description: "Solana meme coin trading bot control panel",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#080b0f" }}>
        {children}
      </body>
    </html>
  );
}
