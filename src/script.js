document.getElementById('uploadForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const orgnr = document.getElementById('orgnr').value;
    const std_landbruksavd_buttons = document.getElementsByName('std_landbruksavd');
    const fileInput = document.getElementById('fileInput');
    const formData = new FormData();

    let std_landbruksavd = '';
    for (const button of std_landbruksavd_buttons) {
        if (button.checked) {
            std_landbruksavd = button.value;
            break;
        }
    }
    
    console.log('Form submitted with orgnr:', orgnr, 'and std_landbruksavd:', std_landbruksavd);
    
    // Loop through each selected file and append it to the FormData object
    formData.append('orgnr', orgnr);
    formData.append('std_landbruksavd', std_landbruksavd);
    for (const file of fileInput.files) {
        formData.append('files', file);
    }

    try {
        const response = await fetch('https://adhoc-go-func-duett-eurn-hte8cehtesh0chc2.northeurope-01.azurewebsites.net/upload_duett/', {
            method: 'POST',
            body: formData
        });

        if(!response.ok) {
            const errorData = await response.json();
            console.error('Error response:', errorData);
            document.getElementById('responseMessage').textContent = (errorData.detail || 'Upload failed');
            return;
        }
        
        const responseZip = await response.bytes();

        const message = response.ok ? 'Files uploaded successfully!' : '1 Upload failed.';
        document.getElementById('responseMessage').textContent = message;

        console.log(response)
        
        if (response.ok) {
            // Create a blob from the response text
            const blob = new Blob([responseZip], { type: 'application/octet-stream' });

            // Create a link to download the blob
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'klient.zip'; // File name for download
            document.body.appendChild(a);
            a.click();

            // Clean up
            a.remove();
            URL.revokeObjectURL(url);
            document.getElementById('responseMessage').textContent = 'Zip-fil lastet ned! Sjekk konverteringslogg.txt for detaljer før du importerer til Go.';
        } else {
            console.log('Upload failed with status:', response.status);
            document.getElementById('responseMessage').textContent = 'Upload failed...';
        }

    } catch (error) {
        console.log(error.message)
        document.getElementById('responseMessage').textContent = 'Error...: ' + error.message;
    }
});

