import React, { useState, useRef } from 'react';
import './App.css';

const VERSION = 'V14.938.9103';

const PEOPLE = [
  { id: 1, name: 'Thomas Müller' },
  { id: 2, name: 'Nicolas Favre' },
  { id: 3, name: 'Marco Bernasconi' },
];

const DOCUMENT_TYPES = [
  { id: 'driver', label: 'Driver License' },
  { id: 'id', label: 'Identity Card' },
  { id: 'passport', label: 'Passport' },
];

const IconDriver = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="7" cy="15" r="1.6" />
    <circle cx="17" cy="15" r="1.6" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);

const IconID = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="12" cy="10" r="2.5" />
    <path d="M8 14c1-1 3-2 4-2s3 1 4 2" />
    <line x1="4" y1="18" x2="20" y2="18" />
  </svg>
);

const IconPassport = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z" />
    <circle cx="12" cy="10" r="3" />
    <path d="M8 16h8" />
  </svg>
);

const IconDocument = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
    <polyline points="13 2 13 9 20 9" />
  </svg>
);

const IconFace = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="8.5" cy="10" r="1.3" />
    <circle cx="15.5" cy="10" r="1.3" />
    <path d="M8.5 14.5c1 1 2 1.5 3.5 1.5s2.5-.5 3.5-1.5" />
  </svg>
);

const IconCheck = () => (
  <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

const IconMail = () => (
  <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>
);

const IconVerifex = ({ size = 24 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V5l7-3z" />
    <path d="M9 11.5l2 2 4-4.5" />
  </svg>
);

const IconLock = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const ACCESS_PASSWORD = 'hY738$hspp!24993';

function Card({ children, footer, align = 'center' }) {
  return (
    <div className="stage">
      <div className="card">
        <header className="brand">
          <IconVerifex size={22} />
          <span>Verifex</span>
        </header>
        <div className={`card-body align-${align}`}>{children}</div>
        {footer && <footer className="card-actions">{footer}</footer>}
      </div>
      <div className="version">{VERSION}</div>
    </div>
  );
}

function App() {
  const [step, setStep] = useState('lock');
  const [password, setPassword] = useState('');
  const [pwError, setPwError] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedDocType, setSelectedDocType] = useState(null);
  const [documentPhoto, setDocumentPhoto] = useState(null);
  const [facePhoto, setFacePhoto] = useState(null);
  const [verifiedPeople, setVerifiedPeople] = useState({});
  const [uploadProgress, setUploadProgress] = useState(0);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const startCamera = async (facingMode = 'environment') => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera error:', err);
      alert('Could not access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    }
  };

  const capturePhoto = (setPhoto) => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      const ctx = canvas.getContext('2d');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
      setPhoto(canvas.toDataURL('image/jpeg'));
      stopCamera();
    }
  };

  const runUpload = (nextStep) => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setStep(nextStep);
          return 100;
        }
        return prev + 10;
      });
    }, 1000);
  };

  const handlePersonContinue = () => selectedPerson && setStep('selectDocument');

  const handleDocumentContinue = () => {
    if (selectedDocType) {
      setStep('captureDocument');
      setTimeout(() => startCamera('environment'), 100);
    }
  };

  const handleDocumentCapture = () => {
    capturePhoto(setDocumentPhoto);
    setStep('uploadingDocument');
    runUpload('documentPreview');
  };

  const handleDocumentContinueFromPreview = () => {
    setStep('captureFace');
    setTimeout(() => startCamera('user'), 100);
  };

  const handleFaceCapture = () => {
    capturePhoto(setFacePhoto);
    setStep('uploadingFace');
    runUpload('facePreview');
  };

  const handleFaceContinueFromPreview = () => {
    stopCamera();
    setVerifiedPeople({ ...verifiedPeople, [selectedPerson.id]: true });
    setStep('thankYou');
  };

  const handleThankYouBack = () => {
    setDocumentPhoto(null);
    setFacePhoto(null);
    setSelectedDocType(null);
    if (Object.keys(verifiedPeople).length === 3) {
      setStep('finished');
    } else {
      setSelectedPerson(null);
      setStep('selectPerson');
    }
  };

  const backToCameraRetake = (cameraStep, facing) => {
    setStep(cameraStep);
    setTimeout(() => startCamera(facing), 100);
  };

  // ---- Card-based screens ----

  if (step === 'lock') {
    const submit = () => {
      if (password === ACCESS_PASSWORD) {
        setPwError(false);
        setStep('welcome');
      } else {
        setPwError(true);
      }
    };
    return (
      <Card footer={<button className="btn solid" onClick={submit} disabled={!password}>Unlock</button>}>
        <div className="hero-icon"><IconLock /></div>
        <h1>Protected Access</h1>
        <p className="lead">This page is restricted. Enter the password you were given to continue.</p>
        <div className="field-wrap">
          <input
            type="password"
            className={`field ${pwError ? 'error' : ''}`}
            placeholder="Password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setPwError(false); }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            autoFocus
          />
          {pwError && <span className="field-error">Incorrect password. Please try again.</span>}
        </div>
      </Card>
    );
  }

  if (step === 'welcome') {
    return (
      <Card footer={<button className="btn solid" onClick={() => setStep('selectPerson')}>Continue</button>}>
        <div className="hero-icon"><IconVerifex size={30} /></div>
        <h1>Identity Verification</h1>
        <p className="lead">
          To access your documents, you must verify your identity with a government-issued document
          (driver's license, identity card or passport) and a quick facial scan.
        </p>
        <div className="flow">
          <div className="flow-step">
            <div className="flow-icon"><IconDocument /></div>
            <span>Document</span>
          </div>
          <div className="flow-arrow">→</div>
          <div className="flow-step">
            <div className="flow-icon"><IconFace /></div>
            <span>Facial ID</span>
          </div>
        </div>
      </Card>
    );
  }

  if (step === 'selectPerson') {
    return (
      <Card
        align="start"
        footer={
          <>
            <button className="btn ghost" onClick={() => setStep('welcome')}>Back</button>
            <button className="btn solid" onClick={handlePersonContinue} disabled={!selectedPerson}>Continue</button>
          </>
        }
      >
        <h2>Select a Person</h2>
        <p className="lead">To access the protected content, verify the identity of the person(s) listed below.</p>
        <div className="list">
          {PEOPLE.map((person) => {
            const done = verifiedPeople[person.id];
            return (
              <button
                key={person.id}
                className={`row ${selectedPerson?.id === person.id ? 'selected' : ''} ${done ? 'done' : ''}`}
                onClick={() => !done && setSelectedPerson(person)}
                disabled={done}
              >
                <span className="row-label">{person.name}</span>
                {done ? (
                  <span className="chip">Processing</span>
                ) : (
                  <span className={`radio ${selectedPerson?.id === person.id ? 'on' : ''}`} />
                )}
              </button>
            );
          })}
        </div>
      </Card>
    );
  }

  if (step === 'selectDocument') {
    return (
      <Card
        align="start"
        footer={
          <>
            <button className="btn ghost" onClick={() => setStep('selectPerson')}>Back</button>
            <button className="btn solid" onClick={handleDocumentContinue} disabled={!selectedDocType}>Continue</button>
          </>
        }
      >
        <h2>Document Type</h2>
        <p className="lead">Choose the document you want to use for<br /><strong>{selectedPerson?.name}</strong></p>
        <div className="list">
          {DOCUMENT_TYPES.map((docType) => (
            <button
              key={docType.id}
              className={`row ${selectedDocType?.id === docType.id ? 'selected' : ''}`}
              onClick={() => setSelectedDocType(docType)}
            >
              <span className="row-icon">
                {docType.id === 'driver' && <IconDriver />}
                {docType.id === 'id' && <IconID />}
                {docType.id === 'passport' && <IconPassport />}
              </span>
              <span className="row-label">{docType.label}</span>
              <span className={`radio ${selectedDocType?.id === docType.id ? 'on' : ''}`} />
            </button>
          ))}
        </div>
      </Card>
    );
  }

  if (step === 'uploadingDocument' || step === 'uploadingFace') {
    const isDoc = step === 'uploadingDocument';
    return (
      <Card>
        <div className="ring" style={{ background: `conic-gradient(#667eea ${uploadProgress * 3.6}deg, #eceefb 0deg)` }}>
          <div className="ring-hole"><span>{uploadProgress}%</span></div>
        </div>
        <h2>{isDoc ? 'Uploading Document' : 'Analyzing Face'}</h2>
        <p className="lead">{isDoc ? 'Securely processing your document…' : 'Running facial recognition…'}</p>
      </Card>
    );
  }

  if (step === 'documentPreview') {
    return (
      <Card
        footer={
          <>
            <button className="btn ghost" onClick={() => backToCameraRetake('captureDocument', 'environment')}>Retake</button>
            <button className="btn solid" onClick={handleDocumentContinueFromPreview}>Continue</button>
          </>
        }
      >
        <h2>Document Preview</h2>
        <p className="lead">Make sure the document is clear and fully readable.</p>
        <div className="preview-doc"><img src={documentPhoto} alt="Document" /></div>
      </Card>
    );
  }

  if (step === 'facePreview') {
    return (
      <Card
        footer={
          <>
            <button className="btn ghost" onClick={() => backToCameraRetake('captureFace', 'user')}>Retake</button>
            <button className="btn solid" onClick={handleFaceContinueFromPreview}>Confirm</button>
          </>
        }
      >
        <h2>Facial Scan Preview</h2>
        <p className="lead">Make sure your face is clearly visible.</p>
        <div className="preview-face"><img src={facePhoto} alt="Face" /></div>
      </Card>
    );
  }

  if (step === 'thankYou') {
    return (
      <Card footer={<button className="btn solid" onClick={handleThankYouBack}>Continue</button>}>
        <div className="status-icon success"><IconCheck /></div>
        <h1>Thank You</h1>
        <p className="lead">Verification for <strong>{selectedPerson?.name}</strong> is complete.</p>
      </Card>
    );
  }

  if (step === 'finished') {
    return (
      <Card footer={<button className="btn solid" onClick={() => window.close()}>Close Window</button>}>
        <div className="status-icon brand"><IconMail /></div>
        <h1>All Done</h1>
        <p className="lead">Every identity has been submitted and is now being processed.</p>
        <div className="notice">A confirmation email will be sent to you shortly.</div>
        <p className="fine">You can now safely close this window.</p>
      </Card>
    );
  }

  // ---- Full-screen camera ----

  if (step === 'captureDocument' || step === 'captureFace') {
    const isDoc = step === 'captureDocument';
    return (
      <div className="camera">
        <video ref={videoRef} autoPlay playsInline muted className="video" />
        <canvas ref={canvasRef} style={{ display: 'none' }} />
        <div className="camera-top">
          <IconVerifex size={18} />
          <span>Verifex</span>
        </div>
        {isDoc ? (
          <div className="doc-frame">
            <span className="corner tl" /><span className="corner tr" />
            <span className="corner bl" /><span className="corner br" />
          </div>
        ) : (
          <div className="face-oval" />
        )}
        <div className="camera-ui">
          <p className="camera-hint">{isDoc ? 'Position the document inside the frame' : 'Center your face inside the oval'}</p>
          <button className="shutter" onClick={isDoc ? handleDocumentCapture : handleFaceCapture}>
            <span className="shutter-dot" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default App;
