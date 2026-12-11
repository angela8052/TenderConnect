import { Link } from "react-router-dom";
import {
  Search,
  ShieldCheck,
  FileText,
  TrendingUp,
  Building2,
  Users,
  LockKeyhole
} from "lucide-react";

function Home() {
  const portalStyle = {
    background: "white",
    padding: "28px",
    borderRadius: "14px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.07)",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px"
  };

  const linkButton = {
    display: "inline-block",
    padding: "12px 22px",
    background: "#102a43",
    color: "white",
    borderRadius: "7px",
    textDecoration: "none",
    fontWeight: "bold"
  };

  return (
    <div style={{ width: "100%", overflowX: "hidden" }}>

      {/* NAVIGATION */}
      <nav style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        padding: "20px 6%",
        background: "#102a43",
        color: "white"
      }}>
        <h2 style={{ color: "#5eead4", margin: 0 }}>
          TenderConnect
        </h2>

        <div style={{
          display: "flex",
          gap: "20px",
          alignItems: "center",
          flexWrap: "wrap"
        }}>
          <Link to="/" style={{ color: "white" }}>Home</Link>
          <Link to="/tenders" style={{ color: "white" }}>Tenders</Link>
          <Link to="/login" style={{ color: "white" }}>Login</Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section style={{
        padding: "80px 6%",
        background: "#e9f7f7",
        textAlign: "center"
      }}>
        <h1 style={{
          fontSize: "clamp(30px, 5vw, 48px)",
          lineHeight: 1.25,
          color: "#102a43",
          margin: "0 auto 20px",
          maxWidth: "850px"
        }}>
          Connecting Opportunities.
          <br />
          Empowering Businesses.
        </h1>

        <p style={{
          margin: "20px auto 30px",
          maxWidth: "650px",
          fontSize: "17px",
          lineHeight: 1.7,
          color: "#334e68"
        }}>
          Discover procurement opportunities, submit competitive
          bids and connect with organisations through one smart
          tender management platform.
        </p>

        <Link to="/tenders" style={linkButton}>
          Explore Tenders
        </Link>
      </section>

      {/* USER PORTALS */}
      <section style={{
        padding: "65px 6%",
        background: "#f5f8fc",
        textAlign: "center"
      }}>
        <h2 style={{ color: "#102a43" }}>
          Choose Your Portal
        </h2>

        <p style={{ color: "#627d98", marginBottom: "35px" }}>
          Access TenderConnect according to your role.
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: "25px",
          maxWidth: "1100px",
          margin: "auto"
        }}>

          {/* ORGANISATION */}
          <div style={portalStyle}>
            <Building2 size={45} color="#2563eb" />
            <h3>Organisation / Buyer</h3>
            <p>
              Publish tenders, manage procurement and evaluate
              supplier applications.
            </p>
            <Link
              to="/login"
              style={linkButton}
            >
              Organisation Login
            </Link>
            <Link to="/register?role=organisation">
              Register Organisation
            </Link>
          </div>

          {/* SUPPLIER */}
          <div style={portalStyle}>
            <Users size={45} color="#16a34a" />
            <h3>Supplier Portal</h3>
            <p>
              Discover available tenders, submit bids and upload
              supporting documents.
            </p>
            <Link to="/login" style={linkButton}>
              Supplier Login
            </Link>
            <Link to="/register?role=supplier">
              Register as Supplier
            </Link>
          </div>

          {/* ADMIN */}
          <div style={portalStyle}>
            <LockKeyhole size={45} color="#9333ea" />
            <h3>Administrator</h3>
            <p>
              Oversee users, monitor procurement activities
              and manage the platform.
            </p>
            <Link to="/login" style={linkButton}>
              Administrator Login
            </Link>
            <p style={{ fontSize: "12px", color: "#627d98" }}>
              Restricted to authorised administrators.
            </p>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section style={{
        padding: "65px 6%",
        textAlign: "center"
      }}>
        <h2>Everything Procurement Needs</h2>

        <div className="stats-grid">

          <div className="stat-card">
            <Search size={35} />
            <h3>Smart Search</h3>
            <p>Find tenders by category and keywords.</p>
          </div>

          <div className="stat-card">
            <FileText size={35} />
            <h3>Online Bidding</h3>
            <p>Submit applications and quotations online.</p>
          </div>

          <div className="stat-card">
            <ShieldCheck size={35} />
            <h3>Secure Platform</h3>
            <p>Protected user accounts and bid records.</p>
          </div>

          <div className="stat-card">
            <TrendingUp size={35} />
            <h3>Analytics</h3>
            <p>Monitor procurement performance.</p>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer style={{
        background: "#102a43",
        color: "white",
        padding: "30px",
        textAlign: "center"
      }}>
        © 2026 TenderConnect.
        Smart Tender and Procurement Management.
      </footer>

    </div>
  );
}

export default Home;