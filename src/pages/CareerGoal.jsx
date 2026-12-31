import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { TRACKS, normalizeTrackId } from "../config/tracks";
import { MAX_FILE_MB } from "../config/app";
import { getErrorMessage } from "../config/errors";
import { updateGithub } from "../services/auth";
import { validateCvFile, uploadCv } from "../services/cv";
import { formatSize, isGithubProfileUrl } from "../services/validation";

export default function CareerGoal() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const { user, careerGoal, cv, githubUrl, update } = useApp();

  // The picked track is only saved when the student presses the main button.
  const [track, setTrack] = useState(() => normalizeTrackId(careerGoal));
  const [useCv, setUseCv] = useState(Boolean(cv));
  const [useGithub, setUseGithub] = useState(Boolean(githubUrl));
  const [file, setFile] = useState(cv); // { name, size } (metadata only)
  const [fileError, setFileError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [github, setGithub] = useState(githubUrl);
  const [saved, setSaved] = useState(false);

  const githubValid = isGithubProfileUrl(github);
  const githubError = github.trim() && !githubValid;

  // CV rules come from the contract: type, content and size, with the
  // messages from errors.json.
  const handleFile = async (picked) => {
    if (!picked) return;
    setUploading(true);
    try {
      await validateCvFile(picked);
      const uploaded = await uploadCv(picked);
      setFile({ name: uploaded.name, size: uploaded.size });
      setFileError("");
    } catch (error) {
      setFileError(getErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  // CV and GitHub are optional: picking none is fine.
  const anySource = useCv || useGithub;
  const sourcesReady = (!useCv || Boolean(file)) && (!useGithub || githubValid);
  const ready = Boolean(track) && sourcesReady && !uploading;

  const buttonLabel = useMemo(() => {
    if (useCv && useGithub) return "Analyze CV & GitHub";
    if (useCv) return "Analyze CV";
    if (useGithub) return "Analyze GitHub";
    return "Save and view my roadmap";
  }, [useCv, useGithub]);

  const missing = !track
    ? "Pick a target career first."
    : useCv && !file
      ? "Upload your CV to continue."
      : useGithub && !githubValid
        ? "Enter a valid GitHub profile link."
        : "";

  const selectedTrack = TRACKS.find((t) => t.id === track);

  const handleSave = () => {
    const nextGithub = useGithub ? github.trim() : "";
    update({
      careerGoal: track,
      cv: useCv ? file : null,
      githubUrl: nextGithub,
    });
    if (user) updateGithub(user.email, nextGithub);
    // No CV/GitHub: just save the goal and stay here.
    // With a source: go to the skills found in it.
    // No CV/GitHub: open the roadmap of the chosen track.
    // With a source: go to the skills found in it.
    if (anySource) navigate("/skills");
    else navigate(`/roadmap?track=${track}`);
  };

  return (
    <div className="cg">
      <style>{css}</style>

      <header className="cg-head">
        <div>
          <h1>Career Goal</h1>
          <span className="cg-underline" />
          <p>Set your target career and connect your data.</p>
        </div>
        {selectedTrack && (
          <div className="cg-chip">
            <small>Target Career</small>
            <strong>{selectedTrack.name}</strong>
          </div>
        )}
      </header>

      <div className="cg-grid">
        <section className="cg-card">
          <h2>1. Choose your target career</h2>
          <div className="cg-tracks">
            {TRACKS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`cg-track ${track === t.id ? "on" : ""}`}
                onClick={() => {
                  setTrack(t.id);
                  setSaved(false);
                }}
                aria-pressed={track === t.id}
              >
                <span className="cg-track-text">
                  <b>{t.name}</b>
                </span>
                <span className={`cg-radio ${track === t.id ? "on" : ""}`} />
              </button>
            ))}
          </div>
        </section>

        <div className="cg-right">
          <section className="cg-card">
            <h2>2. Add your sources (optional)</h2>
            <p className="cg-sub">
              Pick one, both, or none. You can add them later.
            </p>
            <div className="cg-sources">
              <button
                type="button"
                className={`cg-source ${useCv ? "on" : ""}`}
                onClick={() => setUseCv((v) => !v)}
                aria-pressed={useCv}
              >
                <span>Upload CV</span>
                <span className={`cg-check ${useCv ? "on" : ""}`} />
              </button>
              <button
                type="button"
                className={`cg-source ${useGithub ? "on" : ""}`}
                onClick={() => setUseGithub((v) => !v)}
                aria-pressed={useGithub}
              >
                <span>Add GitHub URL</span>
                <span className={`cg-check ${useGithub ? "on" : ""}`} />
              </button>
            </div>
          </section>

          <section className="cg-card cg-fill">
            <h2>3. Your data</h2>

            {!anySource && (
              <div className="cg-empty">
                <div className="cg-empty-icon">+</div>
                <p>
                  A CV or GitHub link is optional. You can save your career goal
                  and open your roadmap now, or add a source in step 2.
                </p>
              </div>
            )}

            {useCv && (
              <div className="cg-block">
                <label className="cg-label">Your CV</label>
                {!file ? (
                  <div
                    className={`cg-drop ${dragging ? "drag" : ""}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      handleFile(e.dataTransfer.files[0]);
                    }}
                  >
                    <p>Drag and drop your file here or</p>
                    <button
                      type="button"
                      className="cg-btn"
                      disabled={uploading}
                      onClick={() => inputRef.current?.click()}
                    >
                      {uploading ? "Uploading..." : "Choose File"}
                    </button>
                    <small>PDF or DOCX up to {MAX_FILE_MB} MB</small>
                  </div>
                ) : (
                  <div className="cg-file">
                    <div>
                      <b>{file.name}</b>
                      <small>{formatSize(file.size)}</small>
                    </div>
                    <div className="cg-file-actions">
                      <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => {
                          setFile(null);
                          setFileError("");
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}{" "}
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.docx"
                  hidden
                  onChange={(e) => {
                    handleFile(e.target.files[0]);
                    e.target.value = "";
                  }}
                />
                {fileError && (
                  <p className="cg-error" role="alert">
                    {fileError}
                  </p>
                )}
              </div>
            )}

            {useGithub && (
              <div className="cg-block">
                <label className="cg-label" htmlFor="gh">
                  GitHub profile link
                </label>
                <input
                  id="gh"
                  className={`cg-input ${githubError ? "bad" : ""}`}
                  type="url"
                  placeholder="https://github.com/username"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                />
                {githubError && (
                  <p className="cg-error" role="alert">
                    Use a profile link like https://github.com/username.
                  </p>
                )}
              </div>
            )}

            <div className="cg-action">
              {!ready && missing && <p className="cg-hint">{missing}</p>}
              {saved && !anySource && (
                <p className="cg-saved" role="status">
                  Career goal saved.
                </p>
              )}
              <button
                type="button"
                className="cg-analyze"
                disabled={!ready}
                onClick={handleSave}
              >
                {buttonLabel}
              </button>
            </div>
          </section>
        </div>
      </div>

      <aside className="cg-note">
        <b>Keep your progress, stay up to date.</b>
        <p>
          If you change your target career, your skills and progress are
          preserved, but analysis needs an update.
        </p>
      </aside>
    </div>
  );
}

const css = `
.cg-saved{margin:0 0 8px;font-weight:700;color:var(--saved)}
.cg{--navy:#12264d;--teal:#3fb89b;--teal-soft:#e2f5ef;--ink:#12264d;--muted:#5b6b86;--line:#12264d;--card:#fff;--card-alt:#fafffd;--file-bg:#eef0f4;--soft-line:#c3cbd9;--analyze:#12264d;--saved:#1d6b3a;
  min-height:100%;display:flex;flex-direction:column;gap:20px;padding:28px 32px;box-sizing:border-box;color:var(--ink);}
.cg *{box-sizing:border-box}
.cg-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}
.cg-head h1{margin:0;font-size:2.1rem;font-weight:800;letter-spacing:-.01em}
.cg-underline{display:block;width:120px;height:6px;border-radius:4px;background:var(--teal);margin:4px 0 10px}
.cg-head p{margin:0;color:var(--muted)}
.cg-chip{border:2px solid var(--teal);background:var(--teal-soft);border-radius:10px;padding:8px 16px;display:flex;flex-direction:column;max-width:320px}
.cg-chip small{font-size:.7rem;color:var(--muted)}
.cg-chip strong{font-size:.9rem}

.cg-grid{flex:1;display:grid;grid-template-columns:1.1fr 1fr;gap:24px;align-items:stretch}
.cg-right{display:flex;flex-direction:column;gap:24px}
.cg-card{position:relative;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:22px 24px 22px 34px;box-shadow:5px 6px 0 rgba(18,38,77,.12)}
.cg-card::before{content:"";position:absolute;left:-7px;top:22px;bottom:22px;width:12px;
  background:radial-gradient(circle at 50% 50%,var(--card) 0 3px,var(--navy) 3.5px 5px,transparent 5.5px) 0 0/12px 36px repeat-y}
.cg-card h2{margin:0 0 14px;font-size:1.15rem}
.cg-sub{margin:-8px 0 14px;color:var(--muted);font-size:.88rem}
.cg-fill{flex:1;display:flex;flex-direction:column}

.cg-tracks{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cg-track{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;cursor:pointer;
  background:var(--card);border:2px solid var(--line);border-radius:12px;padding:16px;min-height:80px;font:inherit;color:inherit;
  transition:background .15s,transform .15s,box-shadow .15s}
.cg-track:hover{box-shadow:3px 4px 0 rgba(18,38,77,.18);transform:translate(-1px,-1px)}
.cg-track.on{background:var(--teal-soft);border-color:var(--teal)}
.cg-track-text{display:flex;flex-direction:column;gap:6px}
.cg-track-text b{font-size:.95rem;line-height:1.25}
.cg-radio,.cg-check{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid var(--line);background:var(--card);position:relative}
.cg-radio.on,.cg-check.on{background:var(--teal);border-color:var(--teal)}
.cg-radio.on::after,.cg-check.on::after{content:"";position:absolute;left:6px;top:2px;width:5px;height:10px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}

.cg-sources{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cg-source{display:flex;align-items:center;justify-content:space-between;cursor:pointer;background:var(--card);border:2px solid var(--line);
  border-radius:10px;padding:14px 16px;font:inherit;font-weight:700;color:inherit}
.cg-source.on{background:var(--teal-soft);border-color:var(--teal)}

.cg-block{display:flex;flex-direction:column;gap:8px;margin-bottom:16px}
.cg-label{font-weight:700;font-size:.9rem}
.cg-drop{border:2px dashed var(--teal);border-radius:12px;padding:26px 16px;text-align:center;background:var(--card-alt);display:flex;flex-direction:column;align-items:center;gap:10px}
.cg-drop.drag{background:var(--teal-soft)}
.cg-drop p{margin:0;font-weight:600}
.cg-drop small{color:var(--muted)}
.cg-btn{background:var(--teal);color:#fff;border:0;border-radius:8px;padding:9px 22px;cursor:pointer;font:inherit;font-weight:700}
.cg-file{display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--file-bg);border-radius:10px;padding:14px 16px}
.cg-file div:first-child{display:flex;flex-direction:column;min-width:0}
.cg-file b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cg-file small{color:var(--muted)}
.cg-file-actions{display:flex;flex-direction:column;align-items:flex-end;gap:2px}
.cg-file-actions button{background:none;border:0;padding:0;cursor:pointer;font:inherit;font-weight:700;font-size:.85rem;color:var(--teal)}
.cg-file-actions .danger{color:#d64545}
.cg-input{width:100%;border:2px solid var(--line);border-radius:10px;padding:12px 14px;font:inherit;background:var(--card)}
.cg-input:focus{outline:3px solid var(--teal-soft);border-color:var(--teal)}
.cg-input.bad{border-color:#d64545}
.cg-error{margin:0;color:#d64545;font-size:.85rem}

.cg-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:var(--muted);text-align:center;
  border:2px dashed var(--soft-line);border-radius:12px;padding:24px}
.cg-empty-icon{width:44px;height:44px;border-radius:50%;background:var(--teal-soft);color:var(--teal);display:grid;place-items:center;font-size:1.6rem;font-weight:700}
.cg-empty p{margin:0;max-width:260px}

.cg-action{margin-top:auto;display:flex;flex-direction:column;gap:8px}
.cg-hint{margin:0;color:var(--muted);font-size:.85rem}
.cg-analyze{width:100%;background:var(--analyze);color:#fff;border:0;border-radius:10px;padding:14px;font:inherit;font-weight:800;cursor:pointer;transition:background .15s}
.cg-analyze:hover:not(:disabled){background:var(--teal)}
.cg-analyze:disabled{background:var(--soft-line);cursor:not-allowed}

.cg-note{background:var(--teal-soft);border-radius:10px;padding:16px 20px}
.cg-note p{margin:6px 0 0;color:var(--muted);font-size:.9rem}

.cg button:focus-visible{outline:3px solid var(--teal);outline-offset:2px}

@media (max-width:1000px){
  .cg{padding:20px 16px}
  .cg-grid{grid-template-columns:1fr}
  .cg-tracks,.cg-sources{grid-template-columns:1fr}
}

:root[data-theme="dark"] .cg{--navy:#e6edf8;--ink:#e6edf8;--muted:#9fb0cc;--line:#e6edf8;--teal-soft:#17413f;
  --card:#121e33;--card-alt:#0f1a2d;--file-bg:#1d2a42;--soft-line:#3a4a66;--analyze:#16396f;--saved:#6fd09a}
`;
