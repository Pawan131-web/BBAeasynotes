import "@/components/admin/admin.css";
import { ThemeProvider } from "@/components/admin/ThemeContext";

export const instant = false;

export const metadata = {
  title: {
    default: "Admin | BBA Easy Notes",
    template: "%s | Admin | BBA Easy Notes",
  },
  icons: {
    icon: "/bbaeasynoteslogo.png",
    shortcut: "/bbaeasynoteslogo.png",
    apple: "/bbaeasynoteslogo.png",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminRootLayout({ children }) {
  return (
    <div id="admin-root" className="admin-root" data-theme="light" suppressHydrationWarning>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            try {
              var v = localStorage.getItem('admin-theme-v2');
              if (!v) {
                localStorage.setItem('admin-theme-v2', 'true');
                localStorage.setItem('admin-theme', 'light');
              }
              var t = localStorage.getItem('admin-theme');
              var theme = t === 'dark' ? 'dark' : 'light';
              document.getElementById('admin-root').setAttribute('data-theme', theme);
            } catch(e) {}
          `,
        }}
      />
      <ThemeProvider>{children}</ThemeProvider>
    </div>
  );
}
