import { useEffect, useState } from "react";
import { Link } from "wouter";
import "./hum-landing.css";

const APP_STORE_URL = "https://apps.apple.com/app/hum-couples/id6823044664";

/** Hum invite codes: 8 letters or digits, shown as "ABCD EFGH". */
function normalized(raw: string | undefined): string | null {
  const code = (raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return code.length === 8 ? code : null;
}

/** Invite links are private: keep them out of search results. */
function useNoIndex() {
  useEffect(() => {
    const tag = document.createElement("meta");
    tag.name = "robots";
    tag.content = "noindex";
    document.head.append(tag);
    return () => tag.remove();
  }, []);
}

/** The code rides in the fragment (`#ABCD2345`), which browsers never send to the server. */
function useInviteCode(): string | null {
  const [code, setCode] = useState(() => normalized(window.location.hash.slice(1)));
  useEffect(() => {
    const update = () => setCode(normalized(window.location.hash.slice(1)));
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return code;
}

/**
 * Where an invite link lands when Hum isn't installed. With Hum installed, iOS opens the app instead
 * (Universal Link, see /.well-known/apple-app-site-association) and this page never shows.
 * Getting Hum copies the invite first, so after installing, "Paste invite" in Hum finds it.
 */
export default function HumJoin() {
  const code = useInviteCode();
  const link = code ? `https://www.harunrashid.dev/hum-couple/join#${code}` : null;
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");

  useEffect(() => {
    document.title = "Join on Hum: Couples";
  }, []);
  useNoIndex();

  async function copyInvite(): Promise<boolean> {
    if (!link) return false;
    try {
      await navigator.clipboard.writeText(link);
      setCopied("done");
      return true;
    } catch {
      setCopied("failed");
      return false;
    }
  }

  async function getHum(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    await copyInvite();
    window.location.href = APP_STORE_URL;
  }

  return (
    <div className="hum">
      <div className="hum-wrap">
        <header className="hum-nav">
          <Link href="/hum-couple" className="hum-brand" aria-label="Hum: Couples home">
            <img src="/hum/icon.jpg" alt="" width={36} height={36} />
            <span>Hum</span>
          </Link>
          <Link href="/hum-couple-support" className="hum-nav-link">Support</Link>
        </header>

        <main className="hum-join">
          <p className="hum-eyebrow">Hum: Couples · for iPhone</p>
          {code ? (
            <>
              <h1 className="hum-display">You're <em>invited.</em></h1>
              <p className="hum-lede">Someone who loves you made a private space for the two of you on Hum.</p>

              <p className="hum-join-code" aria-label={`Invite code ${code.split("").join(" ")}`}>
                {code.slice(0, 4)} {code.slice(4)}
              </p>

              <div className="hum-cta-row">
                <a className="hum-cta hum-cta--primary" href={APP_STORE_URL} onClick={getHum}>
                  Copy invite and get Hum
                </a>
                <button type="button" className="hum-cta hum-cta--quiet" onClick={copyInvite}>
                  Copy invite
                </button>
              </div>
              <p className="hum-join-status" role="status" aria-live="polite">
                {copied === "done" && "Invite copied. In Hum, tap Paste invite."}
                {copied === "failed" && "Couldn't copy. You can type the code instead."}
              </p>

              <ol className="hum-join-steps">
                <li>Get Hum from the App Store. It needs iOS 26.1 or later.</li>
                <li>Open Hum, add your name and choose <strong>Scan their code</strong>.</li>
                <li>Tap <strong>Paste invite</strong>, or enter the code above. It works for 24 hours.</li>
              </ol>

              <p className="hum-join-open">
                Already have Hum? <a className="hum-text-link" href={`humapp://join/${code}`}>Open the invite in Hum</a>
              </p>
            </>
          ) : (
            <>
              <h1 className="hum-display">This invite looks <em>incomplete.</em></h1>
              <p className="hum-lede">
                Ask for the invite again, or open Hum, choose Scan their code and enter the 8-character code.
              </p>
              <div className="hum-cta-row">
                <a className="hum-cta hum-cta--primary" href={APP_STORE_URL}>Get Hum on the App Store</a>
              </div>
            </>
          )}
        </main>

        <footer className="hum-footer">
          <span>© {new Date().getFullYear()} Harun Rashid</span>
          <nav aria-label="Hum links">
            <Link href="/hum-couple-support">Support</Link>
            <Link href="/hum-couple-privacy-policy">Privacy Policy</Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
