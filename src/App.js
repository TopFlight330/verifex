import React, { useState, useRef } from 'react';
import './App.css';

const PEOPLE = [
  { id: 1, name: 'Thomas Müller' },
  { id: 2, name: 'Nicolas Favre' },
  { id: 3, name: 'Marco Bernasconi' },
];

const DOCUMENT_TYPES = [
  { id: 'driver', label: 'Driver License', icon: 'driver' },
  { id: 'id', label: 'Identity Card', icon: 'id' },
  { id: 'passport', label: 'Passport', icon: 'passport' },
];

const IconDriver = () => (
  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="7" cy="15" r="2" />
    <circle cx="17" cy="15" r="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);

const IconID = () => (
  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="12" cy="10" r="2.5" />
    <path d="M8 14c1-1 3-2 4-2s3 1 4 2" />
    <line x1="4" y1="18" x2="20" y2="18" />
  </svg>
);

const IconPassport = () => (
  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z" />
    <circle cx="12" cy="10" r="3" />
    <path d="M8 16h8" />
  </svg>
);

const IconDocument = () => (
  <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#667eea" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
    <polyline points="13 2 13 9 20 9" />
  </svg>
);

const IconFace = () => (
  <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#667eea" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="8" cy="10" r="2" />
    <circle cx="16" cy="10" r="2" />
    <path d="M8 14c1 1 2 2 4 2s3-1 4-2" />
  </svg>
);

const IconCheckmark = () => (
  <svg viewBox="0 0 24 24" width="80" height="80" fill="none" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="11" />
    <path d="M8 12l3 3 5-5" />
  </svg>
);

const IconSuccess = () => (
  <svg viewBox="0 0 24 24" width="80" height="80" fill="none" stroke="#667eea" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const IconVerifex = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const LogoHeader = () => (
  <div className="logo-header">
    <IconVerifex />
    <span>Verifex</span>
  </div>
);

function App() {
  const [step, setStep] = useState('welcome');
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
      const photoData = canvas.toDataURL('image/jpeg');
      setPhoto(photoData);
      stopCamera();
    }
  };

  const handleWelcomeNext = () => {
    setStep('selectPerson');
  };

  const handleSelectPerson = (person) => {
    setSelectedPerson(person);
  };

  const handlePersonContinue = () => {
    if (selectedPerson) {
      setStep('selectDocument');
    }
  };

  const handleSelectDocument = (docType) => {
    setSelectedDocType(docType);
  };

  const handleDocumentContinue = () => {
    if (selectedDocType) {
      setStep('captureDocument');
      setTimeout(() => startCamera('environment'), 100);
    }
  };

  const handleDocumentCapture = () => {
    capturePhoto(setDocumentPhoto);
    setStep('uploadingDocument');
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setStep('documentPreview');
          return 100;
        }
        return prev + 10;
      });
    }, 1000);
  };

  const handleDocumentContinueFromPreview = () => {
    setStep('captureFace');
    setTimeout(() => startCamera('user'), 100);
  };

  const handleFaceCapture = () => {
    capturePhoto(setFacePhoto);
    setStep('uploadingFace');
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setStep('facePreview');
          return 100;
        }
        return prev + 10;
      });
    }, 1000);
  };

  const handleFaceContinueFromPreview = () => {
    stopCamera();
    const newVerified = {
      ...verifiedPeople,
      [selectedPerson.id]: true,
    };
    setVerifiedPeople(newVerified);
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

  const handleClose = () => {
    window.close();
  };

  if (step === 'welcome') {
    return (
      <div className="container">
        <div className="screen">
          <LogoHeader />
          <h1>Identity Verification</h1>
          <p className="description">
            To access your documents, you need to verify your identity by providing a government-issued document
            (driver's license, identity card, or passport) and completing facial recognition.
          </p>
          <div className="icon-row">
            <div className="icon-item">
              <div className="icon">
                <IconDocument />
              </div>
              <small>Document</small>
            </div>
            <span className="arrow">→</span>
            <div className="icon-item">
              <div className="icon">
                <IconFace />
              </div>
              <small>Facial ID</small>
            </div>
          </div>
          <button className="btn-primary" onClick={handleWelcomeNext}>
            Continue
          </button>
        </div>
        <div className="version-text">V14.938.9031</div>
      </div>
    );
  }

  if (step === 'selectPerson') {
    return (
      <div className="container">
        <div className="screen">
          <LogoHeader />
          <h2>Select Person to Verify</h2>
          <p className="description">To access protected content, you must validate the identity of the person or persons listed below.</p>
          <div className="person-list">
            {PEOPLE.map((person) => (
              <button
                key={person.id}
                className={`person-item ${selectedPerson?.id === person.id ? 'selected' : ''} ${
                  verifiedPeople[person.id] ? 'verified' : ''
                }`}
                onClick={() => !verifiedPeople[person.id] && handleSelectPerson(person)}
                disabled={verifiedPeople[person.id]}
              >
                <div className={`person-name ${verifiedPeople[person.id] ? 'processing' : ''}`}>
                  {person.name}
                  {verifiedPeople[person.id] && ' • Processing'}
                </div>
              </button>
            ))}
          </div>
          <div className="button-group">
            <button className="btn-secondary" onClick={() => setStep('welcome')}>
              Back
            </button>
            <button className="btn-primary" onClick={handlePersonContinue} disabled={!selectedPerson}>
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'selectDocument') {
    return (
      <div className="container">
        <div className="screen">
          <h2>Select Document Type</h2>
          <p className="subtitle">Verifying: {selectedPerson?.name}</p>
          <div className="document-types">
            {DOCUMENT_TYPES.map((docType) => (
              <button
                key={docType.id}
                className={`doc-item ${selectedDocType?.id === docType.id ? 'selected' : ''}`}
                onClick={() => handleSelectDocument(docType)}
              >
                <div className="doc-icon">
                  {docType.id === 'driver' && <IconDriver />}
                  {docType.id === 'id' && <IconID />}
                  {docType.id === 'passport' && <IconPassport />}
                </div>
                <span className="doc-label">{docType.label}</span>
              </button>
            ))}
          </div>
          <button className="btn-primary" onClick={handleDocumentContinue} disabled={!selectedDocType}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (step === 'captureDocument') {
    return (
      <div className="container camera-screen">
        <div className="camera-container">
          <video ref={videoRef} autoPlay playsInline muted className="video-feed" />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          <div className="document-frame">
            <div className="frame-corner top-left"></div>
            <div className="frame-corner top-right"></div>
            <div className="frame-corner bottom-left"></div>
            <div className="frame-corner bottom-right"></div>
          </div>
          <div className="capture-instructions">Take a photo of the document</div>
          <button className="btn-capture" onClick={handleDocumentCapture}>
            Capture
          </button>
        </div>
      </div>
    );
  }

  if (step === 'uploadingDocument') {
    return (
      <div className="container">
        <div className="screen">
          <h2>Uploading Document</h2>
          <div className="upload-container">
            <div className="progress-ring">
              <div className="progress-circle" style={{ background: `conic-gradient(#667eea ${uploadProgress * 3.6}deg, #e0e0e0 0deg)` }}></div>
              <div className="progress-text">{uploadProgress}%</div>
            </div>
            <p className="upload-message">Processing your document...</p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'documentPreview') {
    return (
      <div className="container">
        <div className="screen">
          <h2>Document Preview</h2>
          <div className="photo-preview">
            <img src={documentPhoto} alt="Document" />
          </div>
          <button className="btn-primary" onClick={handleDocumentContinueFromPreview}>
            Continue to Facial Recognition
          </button>
        </div>
      </div>
    );
  }

  if (step === 'captureFace') {
    return (
      <div className="container camera-screen">
        <div className="camera-container">
          <video ref={videoRef} autoPlay playsInline muted className="video-feed" />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          <div className="face-oval"></div>
          <div className="capture-instructions">Position your face in the oval</div>
          <button className="btn-capture" onClick={handleFaceCapture}>
            Capture
          </button>
        </div>
      </div>
    );
  }

  if (step === 'uploadingFace') {
    return (
      <div className="container">
        <div className="screen">
          <h2>Analyzing Face</h2>
          <div className="upload-container">
            <div className="progress-ring">
              <div className="progress-circle" style={{ background: `conic-gradient(#667eea ${uploadProgress * 3.6}deg, #e0e0e0 0deg)` }}></div>
              <div className="progress-text">{uploadProgress}%</div>
            </div>
            <p className="upload-message">Running facial recognition...</p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'facePreview') {
    return (
      <div className="container">
        <div className="screen">
          <h2>Facial Recognition Preview</h2>
          <div className="photo-preview face-preview">
            <img src={facePhoto} alt="Face" />
          </div>
          <button className="btn-primary" onClick={handleFaceContinueFromPreview}>
            Confirm & Continue
          </button>
        </div>
      </div>
    );
  }

  if (step === 'thankYou') {
    return (
      <div className="container">
        <div className="screen thank-you-screen">
          <div className="thank-you-icon">
            <IconCheckmark />
          </div>
          <h1>Thank You!</h1>
          <p>Verification for {selectedPerson?.name} is complete.</p>
          <button className="btn-primary" onClick={handleThankYouBack}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (step === 'finished') {
    return (
      <div className="container">
        <div className="screen finished-screen">
          <div className="finished-icon">
            <IconSuccess />
          </div>
          <h1>Finished</h1>
          <p className="finished-message">
            All verifications are complete. Your identity has been verified and is now being processed.
          </p>
          <p className="email-notice">A confirmation email will be sent shortly to your registered email address.</p>
          <p className="close-notice">You can now close this window.</p>
          <button className="btn-primary" onClick={handleClose}>
            Close Window
          </button>
        </div>
      </div>
    );
  }
}

export default App;
