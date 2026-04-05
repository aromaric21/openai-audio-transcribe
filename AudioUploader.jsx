import { useState } from "react";
import axios from 'axios';

const AudioUploader = () =>{

    const [file, setFile] = useState(null);
    const [transcription, setTranscription] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    
    console.log("AudioUploader rendu, file:", file?.name);

    const handleFileChange = (e) =>{
        console.log("handleFileChange appelé", e.target.files[0]);
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            console.log("Fichier sélectionné:", selectedFile.name, "Taille:", selectedFile.size);
        }
    };

    const handleUpload = async () => {
        console.log("handleUpload appelé, file:", file);

        if (!file) {
            console.log("Aucun fichier sélectionné");
            setError("Veuillez sélectionner un fichier");
            return;
        }

        setLoading(true);
        setError("");

        const formData = new FormData();
        formData.append('file', file);

        console.log("Envoi de la requête...");

        try {
            const response = await axios.post('http://localhost:8080/api/transcribe', formData, {
                headers:{
                    'Content-Type': 'multipart/form-data',
                },
                timeout: 600000
            });


            console.log("Réponse reçue:", response.data);
            console.log("Type de réponse:", typeof response.data);

            // Traitement de la réponse
            let transcribedText = "";
            if (typeof response.data === 'string') {
                transcribedText = response.data;
            } else if (response.data && response.data.text) {
                transcribedText = response.data.text;
            } else if (response.data && response.data.output) {
                transcribedText = response.data.output;
            } else {
                transcribedText = JSON.stringify(response.data, null, 2);
            }

            setTranscription(transcribedText);
            console.log("Transcription mise à jour:", transcribedText);
        }
         catch (error) {
            console.error("Error transcribing audio", error);
            console.error("Message:", error.message);
            console.error("Réponse:", error.response);
            console.error("Requête:", error.request);

            if (error.response) {
                setError(`Erreur ${error.response.status}: ${JSON.stringify(error.response.data)}`);
            } else if (error.request) {
                setError("Impossible de contacter le serveur. Vérifiez que le backend est démarré.");
            }else{
                setError(`Erreur: ${error.message}`);
            }
        }finally{
            setLoading(false);
        }
    };

    return(
        <div className="container">
            <h1>Audio to Text Transcriber </h1>
            <div className="file-input">
                <input type="file" accept="audio/*" onChange={handleFileChange}/>
            </div>
            <button className="upload-button" onClick={handleUpload}>Upload and Transcibe</button>
            <div className="transcription-result">
                <h2>Transcription Result</h2>
                <p>{transcription}</p>
            </div>
        </div>
    );
}

export default AudioUploader;