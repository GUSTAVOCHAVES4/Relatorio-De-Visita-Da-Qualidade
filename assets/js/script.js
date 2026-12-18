// --- Função Global para Limpar Seleção ---
window.limparSelecao = function(groupName) {
    const radios = document.querySelectorAll(`input[name="${groupName}"]`);
    radios.forEach(radio => {
        radio.checked = false;
    });
};

document.addEventListener('DOMContentLoaded', () => {
    // --- Variáveis de Elementos do DOM ---
    const evaluationForm = document.getElementById('evaluation-form');
    const responsibleSelect = document.getElementById('responsible-select');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const tableBody = document.querySelector('#action-items-table tbody');
    const minutesOutput = document.getElementById('minutes-output');
    const visitLocalInput = document.getElementById('visit-local');
    const visitDateInput = document.getElementById('visit-date');
    const visitTimeInput = document.getElementById('visit-time');
    const meetingParticipantsInput = document.getElementById('meeting-participants');
    const groupPhotoPreviewContainer = document.getElementById('group-photo-preview');
    const nextVisitDateInput = document.getElementById('next-visit-date');
    const nextVisitTimeInput = document.getElementById('next-visit-time');
    const nextVisitLocalInput = document.getElementById('next-visit-local');
    const actionPlanTableBody = document.querySelector('#action-plan-table tbody');
    const visitObservationsTextarea = document.getElementById('visit-observations-textarea');
    
    // --- Variáveis da Câmera ---
    const cameraModal = document.getElementById('camera-modal');
    const videoFeed = document.getElementById('camera-feed');
    const snapshotCanvas = document.getElementById('camera-snapshot');
    const captureBtn = document.getElementById('capture-btn');
    const openEvidenceCameraBtn = document.getElementById('open-evidence-camera-btn');
    const openGroupCameraBtn = document.getElementById('open-group-camera-btn');
    const flipCameraBtn = document.getElementById('flip-camera-btn');
    const filmStripContainer = document.getElementById('film-strip-container');
    const useSinglePhotoBtn = document.getElementById('use-single-photo-btn');
    const retakeSinglePhotoBtn = document.getElementById('retake-single-photo-btn');
    const doneMultiShotBtn = document.getElementById('done-multi-shot-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');

    // --- VARIÁVEIS (UPLOAD/GALERIA) ---
    const openEvidenceFileBtn = document.getElementById('open-evidence-file-btn');
    const evidenceFileInput = document.getElementById('evidence-file-input');
    const openGroupFileBtn = document.getElementById('open-group-file-btn');
    const groupFileInput = document.getElementById('group-file-input');
    const imagePreviewContainer = document.getElementById('image-preview-container'); 
    const openReadyFileBtn = document.getElementById('open-ready-file-btn');
    const readyFileInput = document.getElementById('ready-file-input');
    const downloadEditedFileBtn = document.getElementById('download-edited-file-btn');
    const clearReadyFileBtn = document.getElementById('clear-ready-file-btn');
    const readyFileStatus = document.getElementById('ready-file-status');
    const qualityReportArea = document.getElementById('quality-report-area');
    const generalReportArea = document.getElementById('general-report-area');
    const showQualityReportBtn = document.getElementById('show-quality-report-btn');
    const showGeneralReportBtn = document.getElementById('show-general-report-btn');
    const generalSectionsContainer = document.getElementById('general-sections-container');
    const addGeneralSectionBtn = document.getElementById('add-general-section-btn');
    const generateGeneralReportBtn = document.getElementById('generate-general-report-btn');
    const generalReportOutput = document.getElementById('general-report-output');
    const generalDatesContainer = document.getElementById('general-dates-container');
    const addGeneralDateBtn = document.getElementById('add-general-date-btn');
    const generalParticipantPhotoInput = document.getElementById('general-participant-photo-input');
    const openGeneralParticipantPhotoBtn = document.getElementById('open-general-participant-photo-btn');
    const generalParticipantPhotoPreview = document.getElementById('general-participant-photo-preview');
    const openGeneralReadyFileBtn = document.getElementById('open-general-ready-file-btn');
    const generalReadyFileInput = document.getElementById('general-ready-file-input');
    const clearGeneralReadyFileBtn = document.getElementById('clear-general-ready-file-btn');
    const generalReadyFileStatus = document.getElementById('general-ready-file-status');
    const imageLightbox = document.getElementById('image-lightbox');
    const imageLightboxContent = document.getElementById('image-lightbox-content');
    const imageLightboxCaption = document.getElementById('image-lightbox-caption');
    const closeImageLightboxBtn = document.getElementById('close-image-lightbox-btn');
    const imageUploadSection = document.getElementById('image-upload-section');
    const qualityContentWrapper = document.querySelector('#quality-report-area .content-wrapper');
    const meetingDetailsSection = document.querySelector('#quality-report-area .meeting-details-section');

    // --- Variáveis de Estado ---
    let meetingItems = [];
    let currentMinutesData = [];
    let uploadedImages = []; 
    let draggedImageIndex = null;
    let importedWordDocument = null;
    let importedEvidenceTable = null;
    let importedReadyFileName = '';
    let groupPhotoImageData = null; 
    let generalParticipantPhoto = null;
    let generalSectionCounter = 0;
    let importedGeneralFileName = '';
    let generalEditorSelection = null;
    
    let tempCapturedImages = []; 
    let currentStream = null;
    let currentCameraTarget = null; 
    let currentFacingMode = 'environment'; 

    // --- Estilo Inline do Botão Girar (Garante que vai aparecer) ---
    const rotateBtnStyle = "position: absolute; top: 5px; right: 35px; background-color: rgba(40, 126, 184, 0.95); color: white; border: 1px solid #1f6797; border-radius: 50%; width: 25px; height: 25px; font-size: 16px; font-weight: bold; display: flex; align-items: center; justify-content: center; cursor: pointer; padding-bottom: 2px; z-index: 10; box-shadow: 0px 2px 4px rgba(0,0,0,0.3);";

    // --- Funções Principais ---
    async function loadDataAndInitialize() {
        try {
            const response = await fetch('assets/data/data.json');
            if (!response.ok) throw new Error(`Erro: ${response.statusText}`);
            meetingItems = await response.json();
            populateResponsibleDatalist();
            tableBody.innerHTML = ''; 
        } catch (error) {
            console.error('Erro ao carregar os dados:', error);
            minutesOutput.textContent = 'Não foi possível carregar os dados.';
        }
    }

    function populateResponsibleDatalist() {
        const responsibles = [...new Set(meetingItems.map(item => item.responsible))].filter(Boolean).sort();
        if(responsibleSelect) {
             responsibleSelect.innerHTML = '<option value="">-- Selecione um responsável --</option>';
            responsibles.forEach(responsible => {
                const option = document.createElement('option');
                option.value = responsible;
                option.textContent = responsible; 
                responsibleSelect.appendChild(option);
            });
        }
    }

    function renderTable(items) {
        tableBody.innerHTML = '';
        let currentSection = '';
        let currentTheme = '';
        let uniqueIdCounter = 0;

        const groupedItems = {};
        items.forEach(item => {
            const groupKey = `${item.section}-${item.theme}-${item.item_number}`;
            if (!groupedItems[groupKey]) {
                groupedItems[groupKey] = { ...item, subitems: [] };
            }
            if (!item.subitem_number && item.description) {
                groupedItems[groupKey].description = item.description;
            }
            if (item.subitem_number) {
                groupedItems[groupKey].subitems.push(item);
            }
        });

        for (const key in groupedItems) {
            const group = groupedItems[key];
            if (group.section !== currentSection) {
                const sectionRow = document.createElement('tr');
                sectionRow.classList.add('section-header');
                sectionRow.innerHTML = `<td colspan="11"><strong>${group.section}</strong></td>`;
                tableBody.appendChild(sectionRow);
                currentSection = group.section;
                currentTheme = '';
            }

            if (group.theme && group.theme !== currentTheme) {
                const themeRow = document.createElement('tr');
                themeRow.classList.add('theme-header');
                themeRow.innerHTML = `<td colspan="11"><strong>Tema: ${group.theme}</strong></td>`;
                tableBody.appendChild(themeRow);
                currentTheme = group.theme;
            }

            uniqueIdCounter++;
            const mainRow = document.createElement('tr');
            mainRow.dataset.masterId = group.master_id;
            mainRow.dataset.mainDescription = group.description || '';
            
            mainRow.innerHTML = `
                <td data-label="Responsável">${group.responsible || ''}</td>
                <td data-label="Seção">${group.section || ''}</td>
                <td data-label="Tema">${group.theme || ''}</td>
                <td data-label="Item">${group.item_number || ''}</td>
                <td data-label="Descrição do Item" class="truncate-text">${group.description || ''}</td>
                <td data-label="Subitem"></td>
                <td data-label="Descrição do Subitem"></td> 
                <td data-label="Nível de Exigência">${group.exigency_level || ''}</td>
                <td data-label="Avaliação">
                    <div class="evaluation-cell">
                        <input type="radio" id="eval-sim-${uniqueIdCounter}" name="evaluation-${uniqueIdCounter}" value="Sim">
                        <label for="eval-sim-${uniqueIdCounter}" class="radio-label">Sim</label>
                        <input type="radio" id="eval-nao-${uniqueIdCounter}" name="evaluation-${uniqueIdCounter}" value="Não">
                        <label for="eval-nao-${uniqueIdCounter}" class="radio-label">Não</label>
                        <input type="radio" id="eval-na-${uniqueIdCounter}" name="evaluation-${uniqueIdCounter}" value="N/A">
                        <label for="eval-na-${uniqueIdCounter}" class="radio-label">N/A</label>
                        <button type="button" class="btn-limpar" onclick="limparSelecao('evaluation-${uniqueIdCounter}')" title="Limpar">✕</button>
                    </div>
                </td>
                <td data-label="Evidências"><textarea name="evidences" placeholder="Evidências..."></textarea></td>
                <td data-label="Propostas"><textarea name="proposals" placeholder="Propostas..."></textarea></td>
            `;
            tableBody.appendChild(mainRow);

            group.subitems.forEach(subitem => {
                uniqueIdCounter++;
                const subitemRow = document.createElement('tr');
                subitemRow.dataset.masterId = subitem.master_id;
                subitemRow.dataset.mainDescription = group.description || '';
                
                subitemRow.innerHTML = `
                    <td data-label="Responsável">${subitem.responsible || ''}</td>
                    <td data-label="Seção">${subitem.section || ''}</td>
                    <td data-label="Tema">${subitem.theme || ''}</td>
                    <td data-label="Item">${subitem.item_number || ''}</td>
                    <td data-label="Descrição do Item" class="truncate-text">${group.description || ''}</td> 
                    <td data-label="Subitem">${subitem.subitem_number || ''}</td>
                    <td data-label="Descrição do Subitem" class="truncate-text">${subitem.subitem_description || ''}</td> 
                    <td data-label="Nível de Exigência">${subitem.exigency_level || ''}</td>
                    <td data-label="Avaliação">
                        <div class="evaluation-cell">
                            <input type="radio" id="eval-sim-${uniqueIdCounter}" name="evaluation-${uniqueIdCounter}" value="Sim">
                            <label for="eval-sim-${uniqueIdCounter}" class="radio-label">Sim</label>
                            <input type="radio" id="eval-nao-${uniqueIdCounter}" name="evaluation-${uniqueIdCounter}" value="Não">
                            <label for="eval-nao-${uniqueIdCounter}" class="radio-label">Não</label>
                            <input type="radio" id="eval-na-${uniqueIdCounter}" name="evaluation-${uniqueIdCounter}" value="N/A">
                            <label for="eval-na-${uniqueIdCounter}" class="radio-label">N/A</label>
                            <button type="button" class="btn-limpar" onclick="limparSelecao('evaluation-${uniqueIdCounter}')" title="Limpar">✕</button>
                        </div>
                    </td>
                    <td data-label="Evidências"><textarea name="evidences" placeholder="Evidências..."></textarea></td>
                    <td data-label="Propostas"><textarea name="proposals" placeholder="Propostas..."></textarea></td>
                `;
                tableBody.appendChild(subitemRow);
            });
        }

        tableBody.querySelectorAll('textarea').forEach(textarea => {
            textarea.style.height = 'auto';
            textarea.style.height = (textarea.scrollHeight) + 'px';
            textarea.addEventListener('input', function () {
                this.style.height = 'auto';
                this.style.height = (this.scrollHeight) + 'px';
            }, false);
        });
    }

    function generateMinutes(allRows) {
        try {
            minutesOutput.innerHTML = '<p>Processando e gerando a ata, por favor aguarde...</p>';
            
            const observationsValue = visitObservationsTextarea ? visitObservationsTextarea.value : '';

            const filledItems = allRows.map(row => {
                const cells = row.querySelectorAll('td');
                const evaluation = cells[8].querySelector('input:checked');
                const evidencesTextarea = cells[9] ? cells[9].querySelector('textarea') : null;
                const proposalsTextarea = cells[10] ? cells[10].querySelector('textarea') : null;

                return {
                    description: row.dataset.mainDescription,
                    responsible: cells[0].textContent,
                    section: cells[1].textContent,
                    theme: cells[2].textContent,
                    item_number: cells[3].textContent,
                    subitem_number: cells[5].textContent,
                    subitem_description: cells[6].textContent,
                    exigency_level: cells[7].textContent,
                    evaluation: evaluation ? evaluation.value : 'Não avaliado',
                    evidences: evidencesTextarea ? evidencesTextarea.value : '',
                    proposals: proposalsTextarea ? proposalsTextarea.value : '',
                };
            });
            
            currentMinutesData = filledItems.filter(item => 
                 item.evaluation !== 'Não avaliado' ||
                 item.evidences.trim() !== '' ||
                 item.proposals.trim() !== ''
            );

            const actionPlanItems = [];
            const actionPlanRows = actionPlanTableBody.querySelectorAll('tr');
            actionPlanRows.forEach(row => {
                const cells = row.querySelectorAll('td');
                const responsible = cells[1].querySelector('input').value;
                const sector = cells[2].querySelector('input').value;
                const deadline = cells[3].querySelector('input').value;
                
                if (responsible.trim() || sector.trim() || deadline.trim()) {
                    actionPlanItems.push({
                        action: cells[0].textContent,
                        responsible: responsible,
                        sector: sector,
                        deadline: deadline
                    });
                }
            });

            const fullReportData = {
                visitLocal: visitLocalInput.value,
                visitDate: visitDateInput.value ? new Date(visitDateInput.value).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '',
                visitTime: visitTimeInput.value,
                participants: meetingParticipantsInput.value,
                nextVisit: `Dia ${nextVisitDateInput.value ? new Date(nextVisitDateInput.value).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '__/__/____'} com ${nextVisitLocalInput.value || '(setor não definido)'} às ${nextVisitTimeInput.value || '__:__'} horas`,
                tableData: currentMinutesData,
                actionPlan: actionPlanItems,
                groupPhoto: groupPhotoImageData,
                evidencePhotos: uploadedImages,
                visitObservations: observationsValue
            };

            minutesOutput.innerHTML = generateMinutesHTML(fullReportData);
            
            const downloadPdfBtn = document.getElementById('download-pdf-btn');
            if (downloadPdfBtn) downloadPdfBtn.addEventListener('click', () => generatePdfDocument(fullReportData));
            
            const downloadWordBtn = document.getElementById('download-word-btn');
            if (downloadWordBtn) downloadWordBtn.addEventListener('click', () => generateWordDocument(fullReportData));

        } catch (error) {
            console.error("ERRO AO GERAR A ATA:", error);
            minutesOutput.innerHTML = `<p style="color: red; font-weight: bold;">Ocorreu um erro ao gerar a ata.</p>`;
        }
    }

    function generateMinutesHTML(data) {
        let html = `<h3>Visualização da Ata Gerada</h3>`;
        html += `<p><strong>Local:</strong> ${data.visitLocal || 'Não informado'}</p>`;
        html += `<p><strong>Data:</strong> ${data.visitDate || 'Não informada'}</p>`;
        html += `<p><strong>Participantes:</strong> ${data.participants || 'Não informados'}</p>`;
        html += `<p><strong>Próxima Visita:</strong> ${data.nextVisit}</p>`;

        if (data.groupPhoto) {
            html += `<h4>Foto da Equipe</h4><img src="${data.groupPhoto.url}" style="max-width: 300px; border-radius: 8px;">`;
        }
        if (data.tableData.length > 0) {
            html += `<h4>Itens de Ação</h4><p>${data.tableData.length} itens registrados.</p>`;
        }
        if (data.actionPlan.length > 0) {
            html += `<h4>Dando um Passo Adiante...</h4><p>${data.actionPlan.length} ações definidas.</p>`;
        }
        if (data.evidencePhotos.length > 0) {
            html += `<h4>Fotos</h4><p id="minutes-photo-count">${data.evidencePhotos.length} fotos anexadas. A ordem usada no PDF/Word acompanha a galeria acima.</p>`;
        }
        html += `
            <div id="download-buttons" style="margin-top: 20px; display: flex; gap: 10px; flex-wrap: wrap;">
                <button id="download-pdf-btn">Baixar .pdf</button>
                <button id="download-word-btn">Baixar .doc</button>
            </div>`;
        return html;
    }

    function escapeHtml(text) {
        if (!text) return '';
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function imageToDataUrl(path) {
        return fetch(path)
            .then(response => response.ok ? response.blob() : Promise.reject())
            .then(blob => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            }))
            .catch(() => null);
    }

    function sanitizeFileName(text) {
        return (text || 'geral').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '_');
    }

    function formatBulletListHtml(text) {
        if (!text || text.trim() === '') return '';
        const items = text.split('\n').map(line => line.trim()).filter(Boolean);
        if (!items.length) return '';
        return `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
    }

    function buildEvidencePhotosRowsHtml(evidencePhotos) {
        const evidencePhotosRowsHtml = [];
        for (let i = 0; i < evidencePhotos.length; i += 2) {
            const left = evidencePhotos[i];
            const right = evidencePhotos[i + 1];
            evidencePhotosRowsHtml.push(`
                <tr>
                    <td style="width: 50%; border: 1pt solid #ddd; padding: 10pt; text-align: center;">${left ? `<img src="${left.url}" width="320">` : '&nbsp;'}</td>
                    <td style="width: 50%; border: 1pt solid #ddd; padding: 10pt; text-align: center;">${right ? `<img src="${right.url}" width="320">` : '&nbsp;'}</td>
                </tr>
            `);
        }
        return evidencePhotosRowsHtml.join('');
    }

    function getImageAspectFromElement(img) {
        const width = Number(img.getAttribute('width')) || img.naturalWidth || 320;
        const height = Number(img.getAttribute('height')) || img.naturalHeight || 240;
        return width && height ? width / height : 4 / 3;
    }

    function getImageAspectFromDataUrl(dataUrl, fallbackAspect) {
        return new Promise(resolve => {
            const image = new Image();
            image.onload = () => resolve(image.width && image.height ? image.width / image.height : fallbackAspect);
            image.onerror = () => resolve(fallbackAspect);
            image.src = dataUrl;
        });
    }

    function findEvidencePhotosTable(doc) {
        const headings = Array.from(doc.querySelectorAll('div, h1, h2, h3, h4, p, b, strong'));
        const photosHeading = headings.find(element => element.textContent.trim().toUpperCase() === 'FOTOS');
        if (!photosHeading) return null;

        let cursor = photosHeading.nextElementSibling;
        while (cursor && cursor.tagName !== 'TABLE') {
            cursor = cursor.nextElementSibling;
        }
        return cursor && cursor.querySelector('img') ? cursor : null;
    }

    function setReadyFileStatus(message, isError = false) {
        if (!readyFileStatus) return;
        readyFileStatus.textContent = message;
        readyFileStatus.classList.toggle('error', isError);
    }

    function syncReadyFileButtons() {
        const hasImportedFile = Boolean(importedWordDocument && importedEvidenceTable);
        if (downloadEditedFileBtn) downloadEditedFileBtn.style.display = hasImportedFile ? 'inline-block' : 'none';
        if (clearReadyFileBtn) clearReadyFileBtn.style.display = hasImportedFile ? 'inline-block' : 'none';
    }

    function clearReadyFileEdit() {
        importedWordDocument = null;
        importedEvidenceTable = null;
        importedReadyFileName = '';
        uploadedImages = [];
        renderImagePreviews();
        syncReadyFileButtons();
        setReadyFileStatus('Nenhum arquivo pronto carregado.');
    }

    async function handleReadyFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
            setReadyFileStatus('PDF não pode ser reeditado neste modo. Anexe um arquivo .doc ou .docx baixado pelo sistema.', true);
            event.target.value = '';
            return;
        }

        try {
            const fileContent = /.docx$/i.test(file.name)
                ? await extractHtmlFromGeneratedDocx(file)
                : await file.text();
            const parser = new DOMParser();
            const parsedDocument = parser.parseFromString(fileContent, 'text/html');
            const evidenceTable = findEvidencePhotosTable(parsedDocument);

            if (!evidenceTable) {
                setReadyFileStatus('Não encontrei a seção FOTOS no arquivo. Use o .doc baixado por este sistema.', true);
                syncReadyFileButtons();
                return;
            }

            const editableImages = Array.from(evidenceTable.querySelectorAll('img'))
                .map(img => ({ url: img.getAttribute('src'), fallbackAspect: getImageAspectFromElement(img) }))
                .filter(image => image.url && image.url.startsWith('data:image'));
            const extractedImages = await Promise.all(editableImages.map(async image => ({
                url: image.url,
                aspect: await getImageAspectFromDataUrl(image.url, image.fallbackAspect)
            })));

            if (!extractedImages.length) {
                setReadyFileStatus('A seção FOTOS foi encontrada, mas não há imagens editáveis nela.', true);
                syncReadyFileButtons();
                return;
            }

            importedWordDocument = parsedDocument;
            importedEvidenceTable = evidenceTable;
            importedReadyFileName = file.name;
            uploadedImages = extractedImages;
            renderImagePreviews();
            syncReadyFileButtons();
            setReadyFileStatus(`${file.name} carregado com ${uploadedImages.length} foto(s). Reorganize, adicione ou exclua fotos e clique em Baixar arquivo alterado.`);
        } catch (error) {
            console.error('Erro ao importar arquivo pronto:', error);
            setReadyFileStatus(error.message || 'Não foi possível ler o arquivo selecionado.', true);
        } finally {
            event.target.value = '';
        }
    }

    async function downloadEditedReadyFile() {
        if (!importedWordDocument || !importedEvidenceTable) {
            setReadyFileStatus('Anexe primeiro um arquivo .doc ou .docx gerado pelo sistema.', true);
            return;
        }

        importedEvidenceTable.innerHTML = buildEvidencePhotosRowsHtml(uploadedImages);
        const serializedHtml = importedWordDocument.documentElement.outerHTML;
        const baseName = sanitizeFileName(importedReadyFileName.replace(/\.[^.]+$/, '') || 'relatorio_editado');
        try {
            await downloadHtmlAsDocx(serializedHtml, `${baseName}_editado.docx`, {
                orientation: 'landscape',
                margins: { top: 567, right: 567, bottom: 567, left: 567 }
            });
            setReadyFileStatus(`Arquivo Word (.docx) alterado baixado com ${uploadedImages.length} foto(s) incorporadas.`);
        } catch (error) {
            console.error('Erro ao exportar arquivo editado:', error);
            setReadyFileStatus(error.message || 'Não foi possível gerar o arquivo Word editado.', true);
        }
    }



    async function downloadHtmlAsDocx(htmlContent, fileName, options = {}) {
        if (!window.docx || !window.docx.Document || !window.docx.Packer ||
            !window.docxHtml || typeof window.docxHtml.htmlToContent !== 'function') {
            throw new Error('O gerador de documentos Word não foi carregado. Atualize a página e tente novamente.');
        }

        const isLandscape = options.orientation === 'landscape';
        const pageWidth = isLandscape ? 16838 : 11906;
        const pageHeight = isLandscape ? 11906 : 16838;
        const margins = options.margins || { top: 1134, right: 1134, bottom: 1134, left: 1134 };
        const documentChildren = window.docxHtml.htmlToContent(htmlContent, {
            maxImageWidth: isLandscape ? 900 : 600,
            onWarning: warning => console.warn('Aviso ao converter conteúdo para Word:', warning)
        });

        if (!documentChildren || !documentChildren.length) {
            throw new Error('O relatório não contém conteúdo compatível para gerar o Word.');
        }

        const wordDocument = new window.docx.Document({
            sections: [{
                properties: {
                    page: {
                        size: {
                            width: pageWidth,
                            height: pageHeight,
                            orientation: isLandscape ? 'landscape' : 'portrait'
                        },
                        margin: margins
                    }
                },
                children: documentChildren
            }]
        });

        const blob = await window.docx.Packer.toBlob(wordDocument);
        if (!blob || !blob.size) throw new Error('O Word foi gerado vazio. Verifique as imagens e o conteúdo do relatório.');

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName.toLowerCase().endsWith('.docx') ? fileName : fileName + '.docx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

function wrapImportedWordHtmlSections(htmlContent) {
        const parsed = new DOMParser().parseFromString(htmlContent, 'text/html');
        const body = parsed.body;
        const originalNodes = Array.from(body.childNodes);
        const rebuilt = parsed.createDocumentFragment();
        let currentContent = null;

        originalNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE && /^H2$/i.test(node.tagName)) {
                const section = parsed.createElement('section');
                const heading = node.cloneNode(true);
                currentContent = parsed.createElement('div');
                currentContent.className = 'section-content';
                section.appendChild(heading);
                section.appendChild(currentContent);
                rebuilt.appendChild(section);
                return;
            }

            if (currentContent) currentContent.appendChild(node.cloneNode(true));
            else rebuilt.appendChild(node.cloneNode(true));
        });

        body.innerHTML = '';
        body.appendChild(rebuilt);
        return '<!DOCTYPE html>' + parsed.documentElement.outerHTML;
    }

    async function extractHtmlFromGeneratedDocx(file) {
        if (!window.JSZip || typeof window.JSZip.loadAsync !== 'function') {
            throw new Error('O leitor de arquivos Word não foi carregado. Atualize a página e tente novamente.');
        }

        const zip = await window.JSZip.loadAsync(file);
        const mhtPart = zip.file('word/afchunk.mht');
        if (!mhtPart) {
            if (!window.mammoth || typeof window.mammoth.convertToHtml !== 'function') {
                throw new Error('O leitor de documentos Word não foi carregado. Atualize a página e tente novamente.');
            }

            const conversion = await window.mammoth.convertToHtml(
                { arrayBuffer: await file.arrayBuffer() },
                {
                    convertImage: window.mammoth.images.imgElement(image =>
                        image.readAsBase64String().then(base64 =>
                            ({ src: 'data:' + image.contentType + ';base64,' + base64 })
                        )
                    )
                }
            );

            if (!conversion.value || !conversion.value.trim()) {
                throw new Error('Não foi possível recuperar o texto e as imagens deste .docx.');
            }
            return wrapImportedWordHtmlSections(conversion.value);
        }

        const mhtContent = await mhtPart.async('string');
        const boundary = '------=mhtDocumentPart';
        const rawParts = mhtContent.split(boundary).slice(1);
        let htmlContent = '';
        const embeddedImages = [];

        rawParts.forEach(rawPart => {
            if (!rawPart || rawPart.trim() === '--') return;
            const separatorIndex = rawPart.search(/\r?\n\r?\n/);
            if (separatorIndex < 0) return;

            const headers = rawPart.slice(0, separatorIndex);
            const body = rawPart.slice(separatorIndex).replace(/^\r?\n/, '').replace(/\r?\n--\s*$/, '').trim();
            const headerValue = name => {
                const line = headers.split(/\r?\n/).find(item => item.toLowerCase().startsWith(name.toLowerCase() + ':'));
                return line ? line.slice(line.indexOf(':') + 1).trim() : '';
            };

            const contentType = headerValue('Content-Type').split(';')[0].trim().toLowerCase();
            const contentEncoding = headerValue('Content-Transfer-Encoding').toLowerCase();
            const contentLocation = headerValue('Content-Location');

            if (contentType === 'text/html') {
                htmlContent = body.replace(/=\r?\n/g, '').replace(/=3D/gi, '=');
            } else if (contentType.startsWith('image/') && contentEncoding === 'base64' && contentLocation) {
                const base64 = body.replace(/\s/g, '');
                embeddedImages.push({
                    location: contentLocation,
                    dataUrl: 'data:' + contentType + ';base64,' + base64
                });
            }
        });

        if (!htmlContent) {
            throw new Error('Não foi possível localizar o conteúdo HTML deste relatório Word.');
        }

        embeddedImages.forEach(image => {
            htmlContent = htmlContent.split(image.location).join(image.dataUrl);
        });
        return htmlContent;
    }

    function setGeneralReadyFileStatus(message, isError = false) {
        if (!generalReadyFileStatus) return;
        generalReadyFileStatus.textContent = message;
        generalReadyFileStatus.classList.toggle('error', isError);
    }

    function clearGeneralReadyFile() {
        importedGeneralFileName = '';
        setGeneralReadyFileStatus('Arquivo carregado desvinculado. Os dados atuais foram mantidos no formulário.');
        generalReportOutput.innerHTML = '';
    }

    function parseImportedDate(value) {
        const text = String(value || '').trim();
        const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (isoMatch) return text;
        const brMatch = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (!brMatch) return '';
        return brMatch[3] + '-' + brMatch[2].padStart(2, '0') + '-' + brMatch[1].padStart(2, '0');
    }

    function normalizeDocxZipPath(path) {
        const segments = [];
        String(path || '').replace(/\\/g, '/').split('/').forEach(part => {
            if (!part || part === '.') return;
            if (part === '..') segments.pop();
            else segments.push(part);
        });
        return segments.join('/');
    }

    function getDocxImageMimeType(path) {
        const extension = String(path || '').split('.').pop().toLowerCase();
        const mimeTypes = {
            png: 'image/png',
            jpg: 'image/jpeg',
            jpeg: 'image/jpeg',
            gif: 'image/gif',
            webp: 'image/webp',
            bmp: 'image/bmp'
        };
        return mimeTypes[extension] || '';
    }

    function cropDocxImageDataUrl(dataUrl, crop = {}) {
        const values = ['l', 't', 'r', 'b'].map(key => {
            const value = Number(crop[key] || 0);
            return Number.isFinite(value) ? Math.max(0, Math.min(100000, value)) : 0;
        });
        const [left, top, right, bottom] = values;
        if (values.every(value => value === 0)) return Promise.resolve(dataUrl);

        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => {
                try {
                    const sourceX = Math.round(image.naturalWidth * left / 100000);
                    const sourceY = Math.round(image.naturalHeight * top / 100000);
                    const sourceWidth = Math.max(1, Math.round(image.naturalWidth * (100000 - left - right) / 100000));
                    const sourceHeight = Math.max(1, Math.round(image.naturalHeight * (100000 - top - bottom) / 100000));
                    if (sourceX + sourceWidth > image.naturalWidth || sourceY + sourceHeight > image.naturalHeight) {
                        throw new Error('Os limites de recorte de uma imagem do Word são inválidos.');
                    }

                    const canvas = document.createElement('canvas');
                    canvas.width = sourceWidth;
                    canvas.height = sourceHeight;
                    const context = canvas.getContext('2d');
                    if (!context) throw new Error('Não foi possível preparar uma imagem recortada.');
                    context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight);
                    resolve(canvas.toDataURL('image/png'));
                } catch (error) {
                    reject(error);
                }
            };
            image.onerror = () => reject(new Error('Não foi possível abrir uma imagem incorporada no Word.'));
            image.src = dataUrl;
        });
    }

    function getWordParagraphHtml(paragraph) {
        const wordNamespace = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

        function renderNode(node) {
            if (node.nodeType !== 1) return '';
            if (node.namespaceURI === wordNamespace) {
                if (node.localName === 't' || node.localName === 'delText') return escapeHtml(node.textContent || '');
                if (node.localName === 'tab') return '&emsp;';
                if (node.localName === 'br' || node.localName === 'cr') return '<br>';
                if (node.localName === 'pPr' || node.localName === 'rPr') return '';
                if (node.localName === 'r') {
                    const properties = node.getElementsByTagNameNS(wordNamespace, 'rPr')[0];
                    let text = Array.from(node.childNodes).map(renderNode).join('');
                    if (!text) return '';
                    if (properties) {
                        const bold = properties.getElementsByTagNameNS(wordNamespace, 'b')[0];
                        const italic = properties.getElementsByTagNameNS(wordNamespace, 'i')[0];
                        const underline = properties.getElementsByTagNameNS(wordNamespace, 'u')[0];
                        if (bold && bold.getAttributeNS(wordNamespace, 'val') !== '0' && bold.getAttributeNS(wordNamespace, 'val') !== 'false') text = '<strong>' + text + '</strong>';
                        if (italic && italic.getAttributeNS(wordNamespace, 'val') !== '0' && italic.getAttributeNS(wordNamespace, 'val') !== 'false') text = '<em>' + text + '</em>';
                        if (underline && underline.getAttributeNS(wordNamespace, 'val') !== 'none') text = '<u>' + text + '</u>';
                    }
                    return text;
                }
            }
            return Array.from(node.childNodes || []).map(renderNode).join('');
        }

        const html = Array.from(paragraph.childNodes).map(renderNode).join('').trim();
        return html && html.replace(/<[^>]*>/g, '').replace(/&emsp;/g, '').trim() ? '<p>' + html + '</p>' : '';
    }

    async function extractDocxContent(file) {
        if (!window.JSZip || typeof window.JSZip.loadAsync !== 'function') {
            throw new Error('O leitor de arquivos Word não foi carregado. Atualize a página e tente novamente.');
        }

        const zip = await window.JSZip.loadAsync(file);
        const documentEntry = zip.file('word/document.xml');
        if (!documentEntry) throw new Error('Não encontrei o conteúdo principal deste arquivo Word.');

        const documentXml = new DOMParser().parseFromString(await documentEntry.async('string'), 'application/xml');
        if (documentXml.getElementsByTagName('parsererror').length) {
            throw new Error('O conteúdo interno do arquivo Word está inválido ou não pôde ser lido.');
        }

        const relationshipEntry = zip.file('word/_rels/document.xml.rels');
        const relationshipMap = new Map();
        if (relationshipEntry) {
            const relationshipsXml = new DOMParser().parseFromString(await relationshipEntry.async('string'), 'application/xml');
            const relationshipNodes = Array.from(relationshipsXml.getElementsByTagNameNS(
                'http://schemas.openxmlformats.org/package/2006/relationships',
                'Relationship'
            ));
            relationshipNodes.forEach(relationship => {
                relationshipMap.set(relationship.getAttribute('Id'), {
                    target: relationship.getAttribute('Target'),
                    external: relationship.getAttribute('TargetMode') === 'External'
                });
            });
        }

        // Percorre cada ocorrência no documento. Isso mantém a ordem e respeita
        // recortes diferentes quando uma imagem é reutilizada mais de uma vez.
        const imageNodes = Array.from(documentXml.getElementsByTagNameNS(
            'http://schemas.openxmlformats.org/drawingml/2006/main',
            'blip'
        ));
        const images = [];
        for (const imageNode of imageNodes) {
            const relationshipId = imageNode.getAttributeNS(
                'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
                'embed'
            );
            const relationship = relationshipMap.get(relationshipId);
            if (!relationship || relationship.external || !relationship.target) continue;

            const imagePath = relationship.target.startsWith('/')
                ? normalizeDocxZipPath(relationship.target)
                : normalizeDocxZipPath('word/' + relationship.target);
            const mimeType = getDocxImageMimeType(imagePath);
            const imageEntry = zip.file(imagePath);
            if (!mimeType || !imageEntry) continue;

            let parent = imageNode.parentElement;
            while (parent && parent.localName !== 'blipFill') parent = parent.parentElement;
            const sourceRectangle = parent
                ? parent.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/main', 'srcRect')[0]
                : null;
            const crop = sourceRectangle ? {
                l: sourceRectangle.getAttribute('l') || 0,
                t: sourceRectangle.getAttribute('t') || 0,
                r: sourceRectangle.getAttribute('r') || 0,
                b: sourceRectangle.getAttribute('b') || 0
            } : {};

            const base64 = await imageEntry.async('base64');
            images.push({ dataUrl: 'data:' + mimeType + ';base64,' + base64, crop });
        }

        // Extrai os parágrafos na ordem do documento, inclusive textos em tabelas
        // e caixas de texto que estejam no XML principal do Word.
        const paragraphNodes = Array.from(documentXml.getElementsByTagNameNS(
            'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
            'p'
        ));
        const paragraphs = paragraphNodes.map(getWordParagraphHtml).filter(Boolean);

        return { images, paragraphs };
    }

    function setGeneralReadyFileStatus(message, isError = false) {
        if (!generalReadyFileStatus) return;
        generalReadyFileStatus.textContent = message;
        generalReadyFileStatus.classList.toggle('error', isError);
    }

    function clearGeneralReadyFile() {
        importedGeneralFileName = '';
        setGeneralReadyFileStatus('Arquivo carregado desvinculado. Os dados atuais foram mantidos no formulário.');
        generalReportOutput.innerHTML = '';
    }

    function parseImportedDate(value) {
        const text = String(value || '').trim();
        const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (isoMatch) return text;
        const brMatch = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (!brMatch) return '';
        return brMatch[3] + '-' + brMatch[2].padStart(2, '0') + '-' + brMatch[1].padStart(2, '0');
    }

    async function handleGeneralReadyFileUpload(event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;

        const isDocx = /\.docx$/i.test(file.name);
        const isHtml = /\.(html?|htm)$/i.test(file.name);
        if (!isDocx && !isHtml) {
            setGeneralReadyFileStatus('Formato não reconhecido. Use um .docx ou .html/.htm. Para arquivos Word antigos, salve uma cópia como .docx.', true);
            event.target.value = '';
            return;
        }

        setGeneralReadyFileStatus('Lendo o arquivo, recuperando os recortes das imagens e extraindo o texto...');
        try {
            let imageItems = [];
            let textParagraphs = [];

            if (isDocx) {
                const importedContent = await extractDocxContent(file);
                imageItems = importedContent.images;
                textParagraphs = importedContent.paragraphs;
            } else {
                const parsedDocument = new DOMParser().parseFromString(await file.text(), 'text/html');
                imageItems = Array.from(parsedDocument.querySelectorAll('img'))
                    .map(img => img.getAttribute('src') || img.src || '')
                    .filter(src => /^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(src))
                    .map(dataUrl => ({ dataUrl, crop: {} }));
                textParagraphs = Array.from(parsedDocument.body.querySelectorAll('h1,h2,h3,h4,p,li'))
                    .map(element => '<p>' + escapeHtml(element.textContent || '') + '</p>')
                    .filter(html => html.replace(/<[^>]*>/g, '').trim());
            }

            if (!imageItems.length && !textParagraphs.length) {
                throw new Error('Não encontrei imagens nem textos importáveis neste arquivo.');
            }

            const importedImages = await Promise.all(imageItems.map(async imageItem => {
                const croppedDataUrl = await cropDocxImageDataUrl(imageItem.dataUrl, imageItem.crop);
                return new Promise((resolve, reject) => {
                    resizeAndCompressImage(croppedDataUrl, 600, (compressedUrl, aspect) => {
                        if (!compressedUrl) {
                            reject(new Error('Uma das imagens não pôde ser processada.'));
                            return;
                        }
                        resolve({ url: compressedUrl, aspect: aspect || 1 });
                    });
                });
            }));

            if (importedImages.length) {
                uploadedImages.push(...importedImages);
                renderImagePreviews();
            }

            if (textParagraphs.length) {
                const baseTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
                addGeneralSection(baseTitle ? 'Texto importado — ' + baseTitle : 'Texto importado do Word');
                const importedSection = generalSectionsContainer.lastElementChild;
                const importedEditor = importedSection && importedSection.querySelector('.general-section-editor');
                if (importedEditor) importedEditor.innerHTML = textParagraphs.join('');
            }

            importedGeneralFileName = file.name;
            const details = [];
            if (importedImages.length) details.push(importedImages.length + ' imagem(ns), com os recortes do Word preservados');
            if (textParagraphs.length) details.push(textParagraphs.length + ' parágrafo(s) em uma seção editável');
            setGeneralReadyFileStatus(
                file.name + ': ' + details.join(' e ') +
                '. Revise o texto importado, apague o que não quiser manter e continue editando o relatório.'
            );
        } catch (error) {
            console.error('Erro ao importar conteúdo do relatório geral:', error);
            setGeneralReadyFileStatus(error.message || 'Não foi possível importar este arquivo.', true);
        } finally {
            event.target.value = '';
        }
    }

    function insertImageIntoGeneralEditor(editor, file) {
        if (!file || !file.type.startsWith('image/')) {
            setGeneralReadyFileStatus('Selecione um arquivo de imagem válido.', true);
            return;
        }

        const reader = new FileReader();
        reader.onload = loadEvent => resizeAndCompressImage(loadEvent.target.result, 1000, imageUrl => {
            editor.focus();
            const selection = window.getSelection();
            let range = generalEditorSelection;
            if (!range || !editor.contains(range.commonAncestorContainer)) {
                range = document.createRange();
                range.selectNodeContents(editor);
                range.collapse(false);
            }
            selection.removeAllRanges();
            selection.addRange(range);
            range.deleteContents();

            const image = document.createElement('img');
            image.src = imageUrl;
            image.alt = file.name || 'Imagem inserida no relatório';
            image.style.maxWidth = '100%';
            image.style.height = 'auto';
            image.style.display = 'block';
            image.style.margin = '12px auto';
            range.insertNode(image);

            const spacer = document.createElement('p');
            spacer.appendChild(document.createElement('br'));
            image.parentNode.insertBefore(spacer, image.nextSibling);
            range.setStart(spacer, 0);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
            generalEditorSelection = null;
        });
        reader.onerror = () => setGeneralReadyFileStatus('Não foi possível ler a imagem selecionada.', true);
        reader.readAsDataURL(file);
    }


    function setReportMode(mode) {
        const isGeneral = mode === 'general';
        const generalCard = generalReportArea.querySelector('.general-report-card');
        if (isGeneral) {
            generalCard.appendChild(imageUploadSection);
        } else {
            qualityContentWrapper.insertBefore(imageUploadSection, meetingDetailsSection);
        }
        generalReportArea.hidden = !isGeneral;
        qualityReportArea.hidden = isGeneral;
        showGeneralReportBtn.classList.toggle('active', isGeneral);
        showQualityReportBtn.classList.toggle('active', !isGeneral);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function saveGeneralEditorSelection(editor) {
        const selection = window.getSelection();
        if (selection && selection.rangeCount && editor.contains(selection.anchorNode) && editor.contains(selection.focusNode)) {
            generalEditorSelection = selection.getRangeAt(0).cloneRange();
        }
    }

    function restoreGeneralEditorSelection(editor) {
        editor.focus();
        const selection = window.getSelection();
        if (generalEditorSelection && editor.contains(generalEditorSelection.commonAncestorContainer)) {
            selection.removeAllRanges();
            selection.addRange(generalEditorSelection);
        } else {
            const range = document.createRange();
            range.selectNodeContents(editor);
            range.collapse(false);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    }

    function runGeneralEditorCommand(editor, command, value = null) {
        restoreGeneralEditorSelection(editor);
        document.execCommand(command, false, value);
        saveGeneralEditorSelection(editor);
    }

    function insertGeneralEditorText(editor, text) {
        restoreGeneralEditorSelection(editor);
        document.execCommand('insertText', false, text);
        saveGeneralEditorSelection(editor);
    }

    function addGeneralSection(title = 'Observações') {
        generalSectionCounter += 1;
        const section = document.createElement('section');
        section.className = 'general-section';
        section.dataset.sectionId = generalSectionCounter;
        section.innerHTML = `
            <div class="general-section-header">
                <input class="general-section-title" type="text" value="${escapeHtml(title)}" aria-label="Título da seção">
                <button type="button" class="general-remove-section" title="Remover esta parte">Remover seção</button>
            </div>
            <div class="text-toolbar" role="toolbar" aria-label="Ferramentas de formatação do texto">
                <div class="toolbar-group" aria-label="Formatação básica">
                    <button type="button" data-command="bold" title="Negrito"><b>N</b></button>
                    <button type="button" data-command="italic" title="Itálico"><i>I</i></button>
                    <button type="button" data-command="underline" title="Sublinhado"><u>S</u></button>
                    <button type="button" data-command="strikeThrough" title="Tachado"><s>abc</s></button>
                </div>
                <div class="toolbar-group" aria-label="Listas e estrutura">
                    <button type="button" data-command="insertUnorderedList" title="Lista com marcadores">• Lista</button>
                    <button type="button" data-command="insertOrderedList" title="Lista numerada">1. Lista</button>
                    <button type="button" data-command="formatBlock" data-value="blockquote" title="Destacar citação">❝ Citação</button>
                    <select class="toolbar-select" data-block-format aria-label="Estilo do parágrafo">
                        <option value="p">Texto normal</option>
                        <option value="h2">Título</option>
                        <option value="h3">Subtítulo</option>
                        <option value="h4">Título menor</option>
                    </select>
                </div>
                <div class="toolbar-group" aria-label="Aparência do texto">
                    <label class="toolbar-color-label" title="Cor do texto">Cor <input type="color" class="general-editor-color" value="#243447" aria-label="Cor do texto"></label>
                    <select class="toolbar-select" data-font-size aria-label="Tamanho do texto">
                        <option value="3">Tamanho normal</option>
                        <option value="2">Pequeno</option>
                        <option value="4">Grande</option>
                        <option value="5">Muito grande</option>
                    </select>
                    <button type="button" data-command="justifyLeft" title="Alinhar à esquerda">⇤</button>
                    <button type="button" data-command="justifyCenter" title="Centralizar">☰</button>
                    <button type="button" data-command="justifyRight" title="Alinhar à direita">⇥</button>
                </div>
                <div class="toolbar-group" aria-label="Inserções">
                    <button type="button" data-insert-text="✓ " title="Inserir símbolo de concluído">✓</button>
                    <button type="button" data-insert-text="→ " title="Inserir seta">→</button>
                    <button type="button" data-insert-text="★ " title="Inserir estrela">★</button>
                    <button type="button" data-insert-text="§ " title="Inserir símbolo de seção">§</button>
                    <button type="button" class="insert-editor-image-btn" title="Inserir imagem nesta seção">▧ Imagem</button>
                </div>
                <input type="file" class="general-editor-image-input" accept="image/*" hidden>
            </div>
            <div class="general-section-editor" contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" data-placeholder="Escreva as anotações e os principais pontos desta seção..."></div>`;
        section.querySelector('.general-remove-section').addEventListener('click', () => section.remove());

        const editor = section.querySelector('.general-section-editor');
        editor.addEventListener('keyup', () => saveGeneralEditorSelection(editor));
        editor.addEventListener('mouseup', () => saveGeneralEditorSelection(editor));
        editor.addEventListener('input', () => saveGeneralEditorSelection(editor));

        section.querySelectorAll('[data-command]').forEach(button => button.addEventListener('mousedown', event => event.preventDefault()));
        section.querySelectorAll('[data-command]').forEach(button => button.addEventListener('click', () => {
            const command = button.dataset.command;
            runGeneralEditorCommand(editor, command, button.dataset.value || null);
        }));
        section.querySelector('[data-block-format]').addEventListener('change', event => {
            runGeneralEditorCommand(editor, 'formatBlock', event.target.value);
            event.target.value = 'p';
        });
        section.querySelector('[data-font-size]').addEventListener('change', event => {
            runGeneralEditorCommand(editor, 'fontSize', event.target.value);
            event.target.value = '3';
        });
        section.querySelector('.general-editor-color').addEventListener('input', event => {
            runGeneralEditorCommand(editor, 'foreColor', event.target.value);
        });
        section.querySelectorAll('[data-insert-text]').forEach(button => {
            button.addEventListener('mousedown', event => event.preventDefault());
            button.addEventListener('click', () => insertGeneralEditorText(editor, button.dataset.insertText));
        });

        const imageInput = section.querySelector('.general-editor-image-input');
        section.querySelector('.insert-editor-image-btn').addEventListener('mousedown', event => event.preventDefault());
        section.querySelector('.insert-editor-image-btn').addEventListener('click', () => {
            saveGeneralEditorSelection(editor);
            imageInput.click();
        });
        imageInput.addEventListener('change', event => {
            const file = event.target.files && event.target.files[0];
            if (file) insertImageIntoGeneralEditor(editor, file);
            event.target.value = '';
        });
        generalSectionsContainer.appendChild(section);
    }

    function addGeneralDate(value = '') {
        const row = document.createElement('div');
        row.className = 'general-date-row';
        row.innerHTML = `<input type="date" aria-label="Data do relatório" value="${value}"><button type="button" title="Remover esta data">Remover</button>`;
        row.querySelector('button').addEventListener('click', () => {
            if (generalDatesContainer.children.length > 1) row.remove();
            else row.querySelector('input').value = '';
        });
        generalDatesContainer.appendChild(row);
    }

    function renderGeneralParticipantPhoto() {
        generalParticipantPhotoPreview.innerHTML = '';
        if (!generalParticipantPhoto) return;
        const image = document.createElement('img');
        image.src = generalParticipantPhoto.url;
        image.alt = 'Foto dos participantes';
        image.title = 'Clique duas vezes para ampliar';
        image.addEventListener('dblclick', () => openImageLightbox(generalParticipantPhoto, 0, 1));
        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'remove-image-btn';
        removeButton.textContent = 'Remover foto';
        removeButton.addEventListener('click', () => {
            generalParticipantPhoto = null;
            renderGeneralParticipantPhoto();
        });
        generalParticipantPhotoPreview.append(image, removeButton);
    }

    function handleGeneralParticipantPhotoUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = uploadEvent => resizeAndCompressImage(uploadEvent.target.result, 800, (url, aspect) => {
            generalParticipantPhoto = { url, aspect };
            renderGeneralParticipantPhoto();
        });
        reader.readAsDataURL(file);
        event.target.value = '';
    }

    function sanitizeEditorHtml(html) {
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        const allowedTags = ['B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'UL', 'OL', 'LI', 'BR', 'DIV', 'P', 'H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'HR', 'FONT', 'SPAN', 'SUB', 'SUP'];
        parsed.body.querySelectorAll('*').forEach(element => {
            if (element.tagName === 'IMG') {
                const imageUrl = element.getAttribute('src') || '';
                if (!imageUrl.startsWith('data:image/')) {
                    element.remove();
                } else {
                    [...element.attributes].forEach(attribute => element.removeAttribute(attribute.name));
                    element.setAttribute('src', imageUrl);
                    element.setAttribute('alt', 'Imagem do relatório');
                    element.style.maxWidth = '100%';
                    element.style.height = 'auto';
                    element.style.display = 'block';
                    element.style.margin = '12px auto';
                }
                return;
            }
            if (!allowedTags.includes(element.tagName)) {
                element.replaceWith(...element.childNodes);
                return;
            }

            const oldStyle = element.getAttribute('style') || '';
            const safeStyle = [];
            oldStyle.split(';').forEach(rule => {
                const separator = rule.indexOf(':');
                if (separator < 0) return;
                const property = rule.slice(0, separator).trim().toLowerCase();
                const value = rule.slice(separator + 1).trim();
                if (['color', 'background-color', 'font-size', 'font-family', 'text-align'].includes(property) &&
                    /^[#(),.%\\w\\s-]+$/i.test(value)) {
                    safeStyle.push(property + ': ' + value);
                }
            });
            const fontColor = element.tagName === 'FONT' ? element.getAttribute('color') : '';
            const legacyFontSize = element.tagName === 'FONT' ? element.getAttribute('size') : '';
            [...element.attributes].forEach(attribute => element.removeAttribute(attribute.name));
            if (safeStyle.length) element.setAttribute('style', safeStyle.join('; '));
            if (fontColor && /^#[0-9a-f]{3,8}$/i.test(fontColor)) element.setAttribute('color', fontColor);
            if (legacyFontSize && /^[1-7]$/.test(legacyFontSize)) element.setAttribute('size', legacyFontSize);
        });
        return parsed.body.innerHTML;
    }

    function openImageLightbox(imageData, index, total = uploadedImages.length) {
        imageLightboxContent.src = imageData.url;
        imageLightboxCaption.textContent = `Foto ${index + 1} de ${total}`;
        imageLightbox.hidden = false;
    }

    function closeImageLightbox() {
        imageLightbox.hidden = true;
        imageLightboxContent.removeAttribute('src');
    }

    async function generateGeneralWordDocument() {
        try {
            if (!window.docx || !window.docxHtml) {
                throw new Error('O gerador nativo de documentos Word não foi carregado. Atualize a página e tente novamente.');
            }
            const title = document.getElementById('general-report-title').value.trim() || 'Relatório geral';
            const eventName = document.getElementById('general-report-event').value.trim();
            const author = document.getElementById('general-report-author').value.trim();
            const participants = document.getElementById('general-report-participants').value.trim();
            const dates = [...generalDatesContainer.querySelectorAll('input')].map(input => input.value ? new Date(input.value).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '').filter(Boolean);
            const sections = [...generalSectionsContainer.querySelectorAll('.general-section')].map(section => ({
                title: section.querySelector('.general-section-title').value.trim(),
                content: sanitizeEditorHtml(section.querySelector('.general-section-editor').innerHTML).trim()
            })).filter(section => section.title || section.content);

            if (!eventName && !author && !participants && !dates.length && !sections.length && !uploadedImages.length && !generalParticipantPhoto) {
                alert('Preencha ao menos uma informação, uma seção ou anexe fotos para gerar o relatório.');
                return;
            }

            const metadata = [
                eventName && '<p><b>Evento / local:</b> ' + escapeHtml(eventName) + '</p>',
                dates.length && '<p><b>Data' + (dates.length > 1 ? 's' : '') + ':</b> ' + escapeHtml(dates.join(', ')) + '</p>',
                author && '<p><b>Responsável:</b> ' + escapeHtml(author) + '</p>',
                participants && '<p><b>Participantes / presentes:</b> ' + escapeHtml(participants) + '</p>'
            ].filter(Boolean).join('');
            const sectionsHtml = sections.map(section =>
                '<section><h2>' + escapeHtml(section.title || 'Informações') + '</h2><div class="section-content">' +
                (section.content || '<p>Não informado.</p>') + '</div></section>'
            ).join('');
            const participantPhotoHtml = generalParticipantPhoto
                ? '<section class="participant-photo"><h2>Foto dos participantes</h2><p><img src="' + generalParticipantPhoto.url + '" width="430"></p></section>'
                : '';
            const photosHtml = uploadedImages.length
                ? '<section><h2>Registros fotográficos</h2><table>' + buildEvidencePhotosRowsHtml(uploadedImages) + '</table></section>'
                : '';

            const wordHtml = '<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>@page { margin: 2cm; } body { font-family: Arial, sans-serif; color: #222; line-height: 1.5; } h1 { color: #004585; text-align: center; font-size: 22pt; border-bottom: 3pt solid #287eb8; padding-bottom: 10pt; } h2 { color: #004585; font-size: 14pt; margin-top: 22pt; border-bottom: 1pt solid #b7d1e2; padding-bottom: 4pt; } .metadata { background: #eef6fb; padding: 10pt 14pt; margin: 16pt 0; } .metadata p { margin: 3pt 0; } .section-content { font-size: 11pt; } .participant-photo { text-align: center; } table { width: 100%; border-collapse: collapse; } td { border: 1pt solid #ddd; padding: 8pt; text-align: center; } img { max-width: 100%; height: auto; }</style></head><body><h1>' +
                escapeHtml(title) + '</h1><div class="metadata">' + (metadata || '<p>Informações do evento não registradas.</p>') +
                '</div>' + participantPhotoHtml + sectionsHtml + photosHtml + '</body></html>';

            const outputFileName = importedGeneralFileName
                ? sanitizeFileName(importedGeneralFileName.replace(/\.[^.]+$/, '')) + '_editado.docx'
                : 'relatorio_' + sanitizeFileName(title) + '.docx';
            await downloadHtmlAsDocx(wordHtml, outputFileName, {
                orientation: 'portrait',
                margins: { top: 1134, right: 1134, bottom: 1134, left: 1134 }
            });

            generalReportOutput.innerHTML = '<h3>Relatório pronto para download</h3><p>O arquivo Word (.docx) foi gerado com as imagens incorporadas ao próprio documento. Elas não dependem de links externos nem da pasta onde o arquivo foi salvo.</p>';
        } catch (error) {
            console.error('Erro ao gerar relatório geral em DOCX:', error);
            alert(error.message || 'Não foi possível gerar o arquivo Word.');
        }
    }

    // --- GERAÇÃO DE WORD ---
    async function generateWordDocument(data) {
        try {
            const [mapImageDataUrl, logoHspmDataUrl, logoSpDataUrl] = await Promise.all([
                imageToDataUrl('assets/images/exemplo_mapeamento.png'),
                imageToDataUrl('assets/images/logo-hspm.jpg'),
                imageToDataUrl('assets/images/logo-prefeitura-sp.jpg')
            ]);

            const tableRowsHtml = data.tableData.map(item => `
                <tr>
                    <td>${escapeHtml(item.section || '')}</td>
                    <td>${escapeHtml(item.theme || '')}</td>
                    <td>${escapeHtml(item.item_number || '')}</td>
                    <td>${escapeHtml(item.description || '')}</td>
                    <td>${escapeHtml(item.subitem_number || '')}</td>
                    <td>${escapeHtml(item.subitem_description || '')}</td>
                    <td>${escapeHtml(item.exigency_level || '')}</td>
                    <td bgcolor="#f2fbf5">${escapeHtml(item.evaluation || '')}</td>
                    <td bgcolor="#f2fbf5">${formatBulletListHtml(item.evidences) || '&nbsp;'}</td>
                    <td bgcolor="#f2fbf5">${formatBulletListHtml(item.proposals) || '&nbsp;'}</td>
                </tr>
            `).join('');

            const actionRowsHtml = data.actionPlan.map(item => `
                <tr>
                    <td>${escapeHtml(item.action || '')}</td>
                    <td>${escapeHtml(item.responsible || '')}</td>
                    <td>${escapeHtml(item.sector || '')}</td>
                    <td>${escapeHtml(item.deadline || '')}</td>
                </tr>
            `).join('');

            const observationsHtml = (data.visitObservations || '').split('\n').map(line => line.trim()).filter(Boolean).map(line => `<p>• ${escapeHtml(line)}</p>`).join('');

            const evidencePhotos = data.evidencePhotos || [];
            const evidencePhotosHtml = buildEvidencePhotosRowsHtml(evidencePhotos);

            const wordHtml = `
                <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
                <head>
                    <meta charset='utf-8'>
                    <style>
                        @page { size: 29.7cm 21cm; margin: 1.0cm; }
                        body { font-family: Arial, sans-serif; }
                        .page-break { page-break-before: always; }
                        table.main-table { border-collapse: collapse; width: 100%; }
                        table.main-table th, table.main-table td { border: 1pt solid #aaa; padding: 4pt; font-size: 12pt; vertical-align: top; line-height: 1.35; word-break: break-word; }
                        table.main-table th { background-color: #287eb8; color: white; font-weight: bold; text-align: center; }
                        ul { margin: 0; padding-left: 15pt; }
                    </style>
                </head>
                <body>
                    <table width="100%" style="border: none;">
                        <tr>
                            <td width="30%" align="left">${logoHspmDataUrl ? `<img src="${logoHspmDataUrl}" height="60">` : ''}</td>
                            <td width="40%" align="center">
                                <div style="font-size: 12pt; font-weight: bold;">HOSPITAL DO SERVIDOR PÚBLICO MUNICIPAL</div>
                                <div style="font-size: 9pt;">ASSESSORIA DE PLANEJAMENTO ESTRATÉGICO E QUALIDADE</div>
                            </td>
                            <td width="30%" align="right">${logoSpDataUrl ? `<img src="${logoSpDataUrl}" height="70">` : ''}</td>
                        </tr>
                    </table><br><br>

                    <table width="100%" cellpadding="0" cellspacing="0" style="border: none;">
                        <tr>
                            <td align="center" bgcolor="#f57f17" style="padding: 40pt 0;">
                                <table width="60%" cellpadding="15"><tr><td bgcolor="#266c93" align="center"><div style="font-size: 28pt; font-weight: bold; color: white;">AUTO AVALIAÇÃO</div></td></tr></table>
                                <table width="100%" cellpadding="8"><tr><td bgcolor="#b4e68c"></td></tr></table><br>
                                <div style="font-size: 16pt; font-weight: bold; color: #333;">ATA DE REGISTRO DA VISITA DE QUALIDADE</div>
                            </td>
                        </tr>
                    </table><br><br>

                    <div style="text-align: center;">
                        <div style="font-size: 14pt; font-weight: bold; margin-bottom: 5pt;">LOCAL: ${escapeHtml(data.visitLocal || 'Não informado')}</div>
                        <div style="font-size: 14pt; font-weight: bold; margin-bottom: 5pt;">DATA: ${escapeHtml(data.visitDate || 'Não informada')}</div>
                        <div style="font-size: 14pt; font-weight: bold;">HORÁRIO: ${escapeHtml(data.visitTime || 'Não informado')}</div>
                    </div><br clear="all" class="page-break" />

                    <table width="100%" bgcolor="#266c93" cellpadding="5" style="margin-bottom: 5pt;"><tr><td><b style="color: white;">PARTICIPANTES:</b></td></tr></table>
                    <p style="font-size: 12pt; line-height: 1.4;">${escapeHtml(data.participants || 'Nenhum participante listado.')}</p>

                    <table width="100%" bgcolor="#266c93" cellpadding="5" style="margin-bottom: 5pt;"><tr><td><b style="color: white;">ASSUNTO DA REUNIÃO:</b></td></tr></table>
                    <p style="font-size: 12pt; line-height: 1.4;"><b>Visita para auditoria de itens Roteiro do CQH</b></p>

                    ${data.groupPhoto?.url ? `<div align="center"><img src="${data.groupPhoto.url}" width="400"></div>` : ''}

                    <p style="font-size: 12pt; line-height: 1.4;"><b>Roteiro:</b> Em anexo / <b>Fotos:</b> Em anexo</p><hr>
                    <p style="font-size: 12pt; line-height: 1.4;"><i>A reunião teve início com a avaliação dos itens pertinentes ao Roteiro do CQH...</i></p>

                    <table width="100%" bgcolor="#266c93" cellpadding="5"><tr><td><b style="color: white;">PRÓXIMA VISITA:</b></td></tr></table>
                    <p style="font-size: 12pt; line-height: 1.4;"><b>${escapeHtml(data.nextVisit || 'Não definida.')}</b></p><br clear="all" class="page-break" />

                    <table class="main-table" style="table-layout: fixed; width: 100%;">
                        <thead>
                            <tr>
                                <th>Seção</th><th>Tema</th><th>Item</th><th>Descrição</th><th>Sub</th><th>Descrição Sub</th><th>Nível</th>
                                <th bgcolor="#8fcf9b" style="color: #1f4d2e;">Avaliação</th>
                                <th bgcolor="#8fcf9b" style="color: #1f4d2e;">Evidências</th>
                                <th bgcolor="#8fcf9b" style="color: #1f4d2e;">Propostas</th>
                            </tr>
                        </thead>
                        <tbody>${tableRowsHtml || `<tr><td colspan='10'>Sem itens.</td></tr>`}</tbody>
                    </table>

                    ${observationsHtml ? `<br clear="all" class="page-break" /><table width="100%" bgcolor="#266c93" cellpadding="5"><tr><td><b style="color: white;">OBSERVAÇÕES DA VISITA:</b></td></tr></table>${observationsHtml}` : ''}

                    ${evidencePhotos.length ? `<br clear="all" class="page-break" /><div style="font-size: 14pt; font-weight: bold; text-align: center; margin-bottom: 10pt;">FOTOS</div>${evidencePhotosHtml}` : ''}

                    <br clear="all" class="page-break" />
                    <div style="font-size: 16pt; font-weight: bold; text-align: center; margin-bottom: 10pt;">DANDO UM PASSO ADIANTE...</div>
                    <table class="main-table" style="table-layout: fixed; width: 100%;">
                        <thead>
                            <tr>
                                <th bgcolor="#004585">AÇÃO</th><th bgcolor="#004585">RESPONSÁVEL</th><th bgcolor="#004585">SETOR</th><th bgcolor="#004585">PRAZO PARA FINALIZAÇÃO</th>
                            </tr>
                        </thead>
                        <tbody>${actionRowsHtml || `<tr><td colspan='4'>Sem ações.</td></tr>`}</tbody>
                    </table>
                    <p style='margin-top: 15pt; font-weight:bold;'>VIDE EXEMPLOS 2 E 3 NA PÁGINA SEGUINTE.</p>

                    <br clear="all" class="page-break" />
                    <div style="font-size: 14pt; font-weight: bold; text-align: center; margin-bottom: 10pt;">ANEXO - MAPEAMENTO DE PROCESSOS</div>
                    ${mapImageDataUrl ? `<div align="center"><img src="${mapImageDataUrl}" width="800"></div>` : '<p>Imagem não disponível.</p>'}
                </body>
                </html>
            `;

            await downloadHtmlAsDocx(wordHtml, `relatorio_visita_${sanitizeFileName(data.visitLocal)}.docx`, {
                orientation: 'landscape',
                margins: { top: 567, right: 567, bottom: 567, left: 567 }
            });
        } catch (error) {
            console.error('Erro no Word:', error);
            alert('Não foi possível gerar o arquivo Word.');
        }
    }

    // --- COMPRESSÃO DE IMAGENS EXTREMA (Deixa os arquivos muito leves) ---
    function resizeAndCompressImage(dataUrl, maxWidth, callback) {
        const img = new Image();
        img.onload = function() {
            let width = img.width;
            let height = img.height;
            // Reduzimos o máximo para 600px
            if (width > maxWidth) {
                height = Math.round((height * maxWidth) / width);
                width = maxWidth;
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // Qualidade reduzida para 0.6 (60%) -> Fica minúsculo em megabytes
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.6);
            const aspectRatio = width / height;
            callback(compressedDataUrl, aspectRatio);
        };
        img.src = dataUrl;
    }

    // --- GIRAR IMAGEM (Mantém a compressão) ---
    function rotateImageBase64(dataUrl, degrees, callback) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            if (degrees === 90 || degrees === 270) {
                canvas.width = img.height;
                canvas.height = img.width;
            } else {
                canvas.width = img.width;
                canvas.height = img.height;
            }
            
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(degrees * Math.PI / 180);
            ctx.drawImage(img, -img.width / 2, -img.height / 2);
            
            // Mantém a qualidade em 0.6 para não inchar ao girar
            const newUrl = canvas.toDataURL('image/jpeg', 0.6);
            const newAspect = canvas.width / canvas.height;
            callback(newUrl, newAspect);
        };
        img.src = dataUrl;
    }

    // --- UPLOAD DE ARQUIVOS ---
async function handleEvidenceFileUpload(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    // 1. Transforma em Array para podermos organizar
    let filesArray = Array.from(files);

    // 2. Ordenação Natural: Garante que o sistema entenda que a "Foto 2" vem antes da "Foto 10"
    filesArray.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

    // 3. Processa todas as imagens, mas obriga o sistema a respeitar a ordem do array acima
    const processPromises = filesArray.map(file => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                // Comprime para no máximo 600px
                resizeAndCompressImage(e.target.result, 600, function(compressedUrl, aspect) {
                    resolve({ url: compressedUrl, aspect: aspect });
                });
            };
            reader.readAsDataURL(file);
        });
    });

    // 4. Aguarda todas terminarem de comprimir
    const processedImages = await Promise.all(processPromises);

    // 5. Salva na galeria na ordem exata e atualiza a tela
    uploadedImages.push(...processedImages);
    renderImagePreviews(); 

    event.target.value = ''; 
}
    function handleGroupFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            // Comprime para no máximo 600px
            resizeAndCompressImage(e.target.result, 600, function(compressedUrl, aspect) {
                groupPhotoImageData = { url: compressedUrl, aspect: aspect };

                groupPhotoPreviewContainer.innerHTML = `
                    <div class="image-preview-wrapper" style="position:relative; width: 150px;">
                        <img src="${groupPhotoImageData.url}" alt="Foto da equipe" style="width: 100%; border-radius: 8px;">
                        <button type="button" class="remove-image-btn" style="position: absolute; top: 5px; right: 5px; background-color: rgba(220, 53, 69, 0.9); color: white; border: none; border-radius: 50%; width: 25px; height: 25px; cursor: pointer;" onclick="removeGroupPhoto()" title="Remover">&times;</button>
                        <button type="button" class="rotate-image-btn" style="${rotateBtnStyle}" onclick="rotateGroupPhoto()" title="Girar Foto">↻</button>
                    </div>
                `;
            });
        };
        reader.readAsDataURL(file);
        event.target.value = '';
    }

    window.removeGroupPhoto = function() {
        groupPhotoImageData = null;
        groupPhotoPreviewContainer.innerHTML = '';
    };

    window.rotateGroupPhoto = function() {
        if (!groupPhotoImageData) return;
        rotateImageBase64(groupPhotoImageData.url, 90, function(newUrl, newAspect) {
            groupPhotoImageData = { url: newUrl, aspect: newAspect };
            groupPhotoPreviewContainer.querySelector('img').src = newUrl;
        });
    };

    function refreshGeneratedPhotoCount() {
        const photoCount = document.getElementById('minutes-photo-count');
        if (photoCount) {
            photoCount.textContent = `${uploadedImages.length} fotos anexadas. A ordem usada no PDF/Word acompanha a galeria acima.`;
        }
    }

    function moveUploadedImage(fromIndex, toIndex) {
        if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= uploadedImages.length || toIndex >= uploadedImages.length) return;
        const [movedImage] = uploadedImages.splice(fromIndex, 1);
        uploadedImages.splice(toIndex, 0, movedImage);
        renderImagePreviews();
    }

    function renderImagePreviews() {
        imagePreviewContainer.innerHTML = '';
        refreshGeneratedPhotoCount();
        if (importedWordDocument && importedReadyFileName) {
            setReadyFileStatus(`${importedReadyFileName} carregado com ${uploadedImages.length} foto(s). Reorganize, adicione ou exclua fotos e clique em Baixar arquivo alterado.`);
        }

        const imageCounts = uploadedImages.reduce((counts, image) => {
            counts[image.url] = (counts[image.url] || 0) + 1;
            return counts;
        }, {});

        uploadedImages.forEach((imageData, index) => {
            const wrapper = document.createElement('div');
            wrapper.classList.add('image-preview-wrapper');
            wrapper.draggable = true;
            wrapper.dataset.index = index;
            wrapper.setAttribute('aria-label', `Foto ${index + 1} de ${uploadedImages.length}. Arraste para reorganizar.`);

            wrapper.addEventListener('dragstart', (event) => {
                draggedImageIndex = index;
                wrapper.classList.add('is-dragging');
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', String(index));
            });

            wrapper.addEventListener('dragover', (event) => {
                event.preventDefault();
                wrapper.classList.add('is-drag-over');
                event.dataTransfer.dropEffect = 'move';
            });

            wrapper.addEventListener('dragleave', () => wrapper.classList.remove('is-drag-over'));

            wrapper.addEventListener('drop', (event) => {
                event.preventDefault();
                wrapper.classList.remove('is-drag-over');
                const fromIndex = draggedImageIndex ?? Number(event.dataTransfer.getData('text/plain'));
                moveUploadedImage(fromIndex, index);
                draggedImageIndex = null;
            });

            wrapper.addEventListener('dragend', () => {
                draggedImageIndex = null;
                wrapper.classList.remove('is-dragging', 'is-drag-over');
            });

            const orderBadge = document.createElement('span');
            orderBadge.classList.add('image-order-badge');
            orderBadge.textContent = index + 1;

            const img = document.createElement('img');
            img.src = imageData.url;
            img.alt = `Foto de evidência ${index + 1}`;
            img.addEventListener('dblclick', () => openImageLightbox(imageData, index));

            const zoomBtn = document.createElement('button');
            zoomBtn.type = 'button';
            zoomBtn.classList.add('image-control-btn', 'image-zoom-btn');
            zoomBtn.innerHTML = '⌕';
            zoomBtn.title = 'Ampliar foto';
            zoomBtn.setAttribute('aria-label', `Ampliar foto ${index + 1}`);
            zoomBtn.onclick = () => openImageLightbox(imageData, index);

            const controls = document.createElement('div');
            controls.classList.add('image-reorder-controls');

            const moveUpBtn = document.createElement('button');
            moveUpBtn.type = 'button';
            moveUpBtn.classList.add('image-control-btn');
            moveUpBtn.innerHTML = '↑';
            moveUpBtn.title = 'Subir foto na ordem';
            moveUpBtn.disabled = index === 0;
            moveUpBtn.onclick = () => moveUploadedImage(index, index - 1);

            const moveDownBtn = document.createElement('button');
            moveDownBtn.type = 'button';
            moveDownBtn.classList.add('image-control-btn');
            moveDownBtn.innerHTML = '↓';
            moveDownBtn.title = 'Descer foto na ordem';
            moveDownBtn.disabled = index === uploadedImages.length - 1;
            moveDownBtn.onclick = () => moveUploadedImage(index, index + 1);

            controls.appendChild(moveUpBtn);
            controls.appendChild(moveDownBtn);

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.innerHTML = '&times;';
            removeBtn.classList.add('remove-image-btn');
            removeBtn.title = 'Remover foto';
            removeBtn.onclick = () => {
                uploadedImages.splice(index, 1);
                renderImagePreviews();
            };

            const rotateBtn = document.createElement('button');
            rotateBtn.type = 'button';
            rotateBtn.innerHTML = '↻';
            rotateBtn.classList.add('rotate-image-btn');
            rotateBtn.title = 'Girar foto';
            rotateBtn.onclick = () => {
                rotateImageBase64(imageData.url, 90, function(newUrl, newAspect) {
                    uploadedImages[index] = { url: newUrl, aspect: newAspect };
                    renderImagePreviews();
                });
            };

            wrapper.appendChild(img);
            wrapper.appendChild(orderBadge);
            wrapper.appendChild(zoomBtn);
            wrapper.appendChild(controls);
            wrapper.appendChild(removeBtn);
            wrapper.appendChild(rotateBtn);
            if (imageCounts[imageData.url] > 1) {
                const duplicateBadge = document.createElement('span');
                duplicateBadge.className = 'image-duplicate-badge';
                duplicateBadge.textContent = 'Possível repetida';
                duplicateBadge.title = 'Esta imagem é idêntica a outra foto anexada.';
                wrapper.appendChild(duplicateBadge);
            }
            imagePreviewContainer.appendChild(wrapper);
        });
    }

    // --- CÂMERA ---
    async function startStream() {
        if (currentStream) currentStream.getTracks().forEach(track => track.stop());
        try {
            currentStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: currentFacingMode } }});
        } catch (err) {
            currentFacingMode = (currentFacingMode === 'user') ? 'environment' : 'user';
            try {
                currentStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: currentFacingMode } }});
            } catch (err2) {
                try {
                    currentStream = await navigator.mediaDevices.getUserMedia({ video: true });
                } catch (err3) {
                    alert("Nenhuma câmera encontrada.");
                    closeModal(); 
                    return;
                }
            }
        }
        videoFeed.srcObject = currentStream;
    }

    async function openCamera(target) {
        videoFeed.style.display = 'block';
        snapshotCanvas.style.display = 'none';
        captureBtn.style.display = 'inline-block';
        closeModalBtn.style.display = 'inline-block';
        flipCameraBtn.style.display = 'inline-block'; 
        
        tempCapturedImages = [];
        filmStripContainer.innerHTML = '';
        currentCameraTarget = target;

        if (target === 'evidence') {
            currentFacingMode = 'environment'; 
            filmStripContainer.style.display = 'block';
            doneMultiShotBtn.style.display = 'inline-block';
            useSinglePhotoBtn.style.display = 'none';
            retakeSinglePhotoBtn.style.display = 'none';
        } else {
            currentFacingMode = 'user'; 
            filmStripContainer.style.display = 'none';
            doneMultiShotBtn.style.display = 'none';
            useSinglePhotoBtn.style.display = 'none';
            retakeSinglePhotoBtn.style.display = 'none';
        }

        await startStream(); 
        cameraModal.style.display = 'flex'; 
    }

    function closeModal() {
        if (currentStream) currentStream.getTracks().forEach(track => track.stop());
        cameraModal.style.display = 'none';
        flipCameraBtn.style.display = 'none'; 
        currentCameraTarget = null;
        tempCapturedImages = [];
        filmStripContainer.innerHTML = '';
    }

    function capturePhoto() {
        const context = snapshotCanvas.getContext('2d');
        let width = videoFeed.videoWidth;
        let height = videoFeed.videoHeight;
        // Comprime direto da câmera
        const maxWidth = 600;
        if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
        }

        snapshotCanvas.width = width;
        snapshotCanvas.height = height;
        context.drawImage(videoFeed, 0, 0, width, height);
        
        // Qualidade 0.6 (leve)
        const imageDataUrl = snapshotCanvas.toDataURL('image/jpeg', 0.6);
        const aspectRatio = width / height;
        const photoData = { url: imageDataUrl, aspect: aspectRatio };

        if (currentCameraTarget === 'evidence') {
            tempCapturedImages.push(photoData);
            const img = document.createElement('img');
            img.src = photoData.url;
            filmStripContainer.appendChild(img);
        } else {
            videoFeed.style.display = 'none';
            snapshotCanvas.style.display = 'block';
            captureBtn.style.display = 'none';
            flipCameraBtn.style.display = 'none'; 
            useSinglePhotoBtn.style.display = 'inline-block';
            retakeSinglePhotoBtn.style.display = 'inline-block';
        }
    }

    function retakeSinglePhoto() {
        videoFeed.style.display = 'block';
        snapshotCanvas.style.display = 'none';
        captureBtn.style.display = 'inline-block';
        flipCameraBtn.style.display = 'inline-block'; 
        useSinglePhotoBtn.style.display = 'none';
        retakeSinglePhotoBtn.style.display = 'none';
    }

    function useSingleCapturedPhoto() {
        const imageDataUrl = snapshotCanvas.toDataURL('image/jpeg', 0.6);
        const aspectRatio = snapshotCanvas.width / snapshotCanvas.height;
        
        groupPhotoImageData = { url: imageDataUrl, aspect: aspectRatio };
        groupPhotoPreviewContainer.innerHTML = `
            <div class="image-preview-wrapper" style="position:relative; width: 150px;">
                <img src="${groupPhotoImageData.url}" alt="Foto da equipe" style="width: 100%; border-radius: 8px;">
                <button type="button" class="remove-image-btn" style="position: absolute; top: 5px; right: 5px; background-color: rgba(220, 53, 69, 0.9); color: white; border: none; border-radius: 50%; width: 25px; height: 25px; cursor: pointer;" onclick="removeGroupPhoto()" title="Remover">&times;</button>
                <button type="button" class="rotate-image-btn" style="${rotateBtnStyle}" onclick="rotateGroupPhoto()" title="Girar Foto">↻</button>
            </div>
        `;
        closeModal();
    }

    function saveMultiShotPhotos() {
        uploadedImages.push(...tempCapturedImages);
        renderImagePreviews(); 
        closeModal();
    }
    
    // --- GERADOR DE PDF ---
    function generatePdfDocument(data) {
        try {
            if (typeof window.jspdf.jsPDF.API.autoTable !== 'function') {
                alert('Erro: jsPDF-AutoTable não carregado.'); return;
            }
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('l', 'mm', 'a4');
            const pageHeight = doc.internal.pageSize.getHeight();
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 15;
            const pageBottom = pageHeight - margin;

            const azulTitulo = [38, 108, 147]; const brancoTexto = [255, 255, 255]; 
            const laranjaPrincipal = [245, 127, 23]; const verdeEscurecido = [180, 230, 140]; const cinzaSombra = [189, 189, 189];
            
            const logoHSPM = 'assets/images/logo-hspm.jpg';
            const logoSP = 'assets/images/logo-prefeitura-sp.jpg';
            
            doc.addImage(logoHSPM, 'JPG', margin, 8, 35, 12);
            doc.addImage(logoSP, 'JPG', pageWidth - margin - 40, 8, 40, 12);
            
            doc.setFontSize(14); doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'bold');
            doc.text('HOSPITAL DO SERVIDOR PÚBLICO MUNICIPAL', pageWidth / 2, 15, { align: 'center' });
            doc.setFontSize(10); doc.setFont('helvetica', 'normal');
            doc.text('ASSESSORIA DE PLANEJAMENTO ESTRATÉGICO E QUALIDADE', pageWidth / 2, 21, { align: 'center' });
            
            doc.setFillColor.apply(null, cinzaSombra); doc.circle(pageWidth / 2 + 2, pageHeight / 2 + 2, 80, 'F');
            doc.setFillColor.apply(null, laranjaPrincipal); doc.circle(pageWidth / 2, pageHeight / 2, 80, 'F');
            doc.setFillColor.apply(null, verdeEscurecido); 
            doc.rect(margin + 30, pageHeight / 2 - 8, pageWidth - (margin * 2) - 60, 12, 'F');

            doc.setFillColor.apply(null, azulTitulo);
            const rectWidth = 140; const rectY = (pageHeight / 2) - 28; 
            doc.roundedRect((pageWidth - rectWidth) / 2, rectY, rectWidth, 18, 2, 2, 'F'); 

            doc.setFontSize(32); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold');
            doc.text('AUTO AVALIAÇÃO', pageWidth / 2, rectY + 13, { align: 'center' }); 

            doc.setFontSize(16); doc.setTextColor(51, 51, 51); doc.setFont('helvetica', 'bold'); 
            doc.text('ATA DE REGISTRO DA VISITA DE QUALIDADE', pageWidth / 2, pageHeight / 2 + 1, { align: 'center' });

            doc.setFontSize(14); doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'bold');
            doc.text(`LOCAL: ${data.visitLocal || 'Não informado'}`, pageWidth / 2, pageHeight / 2 + 25, { align: 'center' });
            doc.text(`DATA: ${data.visitDate || 'Não informada'}`, pageWidth / 2, pageHeight / 2 + 34, { align: 'center' });
            doc.text(`HORÁRIO: ${data.visitTime || 'Não informado'}`, pageWidth / 2, pageHeight / 2 + 43, { align: 'center' });

            doc.addPage();
            let y = margin;
            const barHeight = 7; 

            doc.setFillColor.apply(null, azulTitulo); doc.roundedRect(margin, y, pageWidth - (margin * 2), barHeight, 2, 2, 'F');
            doc.setFontSize(12); doc.setTextColor.apply(null, brancoTexto); doc.setFont('helvetica', 'bold');
            doc.text('PARTICIPANTES:', margin + 3, y + 5); 
            y += barHeight + 5; 
            
            doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 0, 0); doc.setFontSize(12);
            const participantsText = doc.splitTextToSize(data.participants || 'Nenhum participante listado.', pageWidth - (margin * 2) - 5); 
            doc.text(participantsText, margin + 2, y); 
            y += participantsText.length * 6.5 + 10;

            doc.setFillColor.apply(null, azulTitulo); doc.roundedRect(margin, y, pageWidth - (margin * 2), barHeight, 2, 2, 'F');
            doc.setFontSize(12); doc.setTextColor.apply(null, brancoTexto); doc.setFont('helvetica', 'bold');
            doc.text('ASSUNTO DA REUNIÃO:', margin + 3, y + 5);
            y += barHeight + 5; 
            doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 0, 0); doc.setFontSize(12);
            doc.text('Visita para auditoria de itens Roteiro do CQH', margin + 2, y); 
            y += 12; 

            if (data.groupPhoto && data.groupPhoto.url) { 
                let renderWidth = 110;
                let renderHeight = data.groupPhoto.aspect ? (renderWidth / data.groupPhoto.aspect) : 70;
                if (renderHeight > 75) { renderHeight = 75; renderWidth = renderHeight * data.groupPhoto.aspect; }
                doc.addImage(data.groupPhoto.url, 'PNG', (pageWidth - renderWidth) / 2, y, renderWidth, renderHeight);
                y += renderHeight + 10; 
            } else { y += 10; }
            
            doc.setFontSize(12); doc.setFont('helvetica', 'bold'); doc.text('Roteiro:', margin, y); doc.setFont('helvetica', 'normal'); doc.text('Em anexo', margin + 20, y); y += 7;
            doc.setFont('helvetica', 'bold'); doc.text('Fotos:', margin, y); doc.setFont('helvetica', 'normal'); doc.text('Em anexo', margin + 20, y); y += 11;  
            
            doc.setDrawColor(0); doc.setLineWidth(0.5); doc.line(margin, y, pageWidth - margin, y); y += 8;

            const paragraph = "A reunião teve início com a avaliação dos itens pertinentes ao Roteiro do CQH. Foram mostradas evidências dos itens, conforme descrito abaixo e anexamos uma proposta \npara dar um passo adiante para a próxima visita.";
            const paragraphLines = doc.splitTextToSize(paragraph, pageWidth - (margin * 2));
            doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(paragraphLines, margin, y);
            y += (paragraphLines.length * 6.5) + 14; 

            if (y + barHeight + 10 > pageBottom) { doc.addPage(); y = margin; }

            doc.setFillColor.apply(null, azulTitulo); doc.roundedRect(margin, y, pageWidth - (margin * 2), barHeight, 2, 2, 'F');
            doc.setFontSize(12); doc.setTextColor.apply(null, brancoTexto); doc.setFont('helvetica', 'bold');
            doc.text('PRÓXIMA VISITA:', margin + 3, y + 5);
            y += barHeight + 6; 
            doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 0, 0); doc.setFontSize(12);
            doc.text(data.nextVisit || 'Não definida.', margin + 2, y); 
            
            doc.addPage(); let finalY = margin; 

            if (data.tableData.length > 0) {
                doc.autoTable({
                    startY: finalY, rowPageBreak: 'avoid', tableWidth: pageWidth - (margin * 2),  
                    head: [['Seção', 'Tema', 'Item', 'Descrição do Item', 'Subitem', 'Descrição do Subitem', 'Nível de\nExigência', 'Avaliação', 'Evidências', 'Propostas']],
                    body: data.tableData.map(item => {
                        const formatAsList = (text) => text ? text.split('\n').map(l => l.trim()).filter(l => l !== '').map(l => `• ${l}`).join('\n') : '';
                        return [item.section, item.theme, item.item_number, item.description, item.subitem_number, item.subitem_description, item.exigency_level, item.evaluation, formatAsList(item.evidences), formatAsList(item.proposals)];
                    }),
                    theme: 'grid',
                    headStyles: { fillColor: [40, 126, 184], fontSize: 10.5, cellPadding: 2.4, halign: 'center', valign: 'middle', font: 'helvetica', overflow: 'linebreak' },
                    styles: { font: 'helvetica', fontSize: 12, cellPadding: 2, halign: 'center', valign: 'middle', overflow: 'linebreak', textDirection: 'ltr' },
                    columnStyles: { 0:{cellWidth:36}, 1:{cellWidth:26}, 2:{cellWidth:13, halign:'center'}, 3:{cellWidth:33}, 4:{cellWidth:14, halign:'center'}, 5:{cellWidth:33}, 6:{cellWidth:17, halign:'center'}, 7:{cellWidth:22, halign:'center', fillColor:[234, 248, 238]}, 8:{cellWidth:40, halign:'center', fillColor:[242, 251, 245]}, 9:{cellWidth:33, halign:'center', fillColor:[242, 251, 245]} },
                    didParseCell: (hookData) => { if (hookData.section === 'head' && [7, 8, 9].includes(hookData.column.index)) { hookData.cell.styles.fillColor = [143, 207, 155]; hookData.cell.styles.textColor = [31, 77, 46]; } },
                    didDrawPage: (hookData) => { finalY = hookData.cursor.y; }
                });
            }
            
            if (data.visitObservations && data.visitObservations.trim() !== '') {
                doc.addPage(); finalY = margin; 
                doc.setFillColor.apply(null, azulTitulo); doc.roundedRect(margin, finalY, pageWidth - (margin * 2), 10, 3, 3, 'F');
                doc.setFontSize(14); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.text('OBSERVAÇÕES DA VISITA :', margin + 5, finalY + 6.5); 
                finalY += 18; doc.setFontSize(12); doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'normal');
                data.visitObservations.split('\n').forEach(line => {
                    if (line.trim() !== '') {
                        if (finalY > pageHeight - margin) { doc.addPage(); finalY = margin; }
                        const textLines = doc.splitTextToSize(`• ${line.trim()}`, pageWidth - (margin * 2) - 5); doc.text(textLines, margin + 5, finalY); finalY += textLines.length * 6;
                    }
                });
            }

            if (data.evidencePhotos && data.evidencePhotos.length > 0) {
                const photosPerPage = 3;
                const cellGap = 8;
                const availableWidth = pageWidth - (margin * 2) - (cellGap * (photosPerPage - 1));
                const cellWidth = availableWidth / photosPerPage;
                const maxPhotoHeight = pageHeight - (margin * 2) - 25;

                data.evidencePhotos.forEach((photo, index) => {
                    if (index % photosPerPage === 0) {
                        doc.addPage();
                        y = margin;
                        doc.setFontSize(16);
                        doc.setFont('helvetica', 'bold');
                        doc.setTextColor(0,0,0);
                        doc.text('FOTOS', pageWidth / 2, y, { align: 'center' });
                        y += 15;
                    }

                    const slotIndex = index % photosPerPage;
                    let renderWidth = cellWidth;
                    let renderHeight = renderWidth / (photo.aspect || 1);
                    if (renderHeight > maxPhotoHeight) {
                        renderHeight = maxPhotoHeight;
                        renderWidth = renderHeight * (photo.aspect || 1);
                    }
                    const cellX = margin + slotIndex * (cellWidth + cellGap);
                    const photoX = cellX + ((cellWidth - renderWidth) / 2);
                    doc.addImage(photo.url, 'JPEG', photoX, y, renderWidth, renderHeight);
                });
            }

            if (data.actionPlan.length > 0) {
                doc.addPage(); y = margin; doc.setFontSize(16); doc.setFont('helvetica', 'bold'); doc.setTextColor(0,0,0); doc.text('DANDO UM PASSO ADIANTE...', pageWidth / 2, y, { align: 'center' }); y += 12;
                doc.autoTable({ startY: y, rowPageBreak: 'avoid', head: [['AÇÃO', 'RESPONSÁVEL', 'SETOR', 'PRAZO PARA FINALIZAÇÃO']], body: data.actionPlan.map(item => [item.action, item.responsible, item.sector, item.deadline]), theme: 'grid', headStyles: { fillColor: [0, 69, 133], font: 'helvetica', fontSize: 12, cellPadding: 2, halign: 'center', valign: 'middle' }, styles: { font: 'helvetica', fontSize: 12, cellPadding: 2.5, halign: 'left', valign: 'top', overflow: 'linebreak' }, columnStyles: {0:{cellWidth:90},1:{cellWidth:60},2:{cellWidth:55},3:{cellWidth:62}} });
                let noteY = (doc.lastAutoTable?.finalY || y) + 10; if (noteY > pageBottom) { doc.addPage(); noteY = margin; }
                doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(40, 40, 40); doc.text('VIDE EXEMPLOS 2 E 3 NA PÁGINA SEGUINTE.', margin, noteY);
            }

            doc.addPage(); doc.addImage('assets/images/exemplo_mapeamento.png', 'PNG', margin, margin, pageWidth - (2 * margin), pageHeight - (2 * margin));
            doc.save(`relatorio_visita_${data.visitLocal.replace(/\s+/g, '_') || 'geral'}.pdf`);
        } catch (error) { console.error("Erro:", error); alert("Erro ao gerar PDF."); }
    }

    // --- LISTENERS EXTRAS ---
    if (responsibleSelect) {
        responsibleSelect.addEventListener('change', (e) => {
            const val = e.target.value.toUpperCase();
            if (val) { renderTable(meetingItems.filter(i => i.responsible && i.responsible.toUpperCase() === val)); } 
            else { tableBody.innerHTML = ''; }
        });
    }
    
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            if(responsibleSelect) responsibleSelect.value = ''; 
            tableBody.innerHTML = ''; minutesOutput.innerHTML = ''; clearReadyFileEdit();
        });
    }

    if(openReadyFileBtn) openReadyFileBtn.addEventListener('click', () => readyFileInput.click());
    if(readyFileInput) readyFileInput.addEventListener('change', handleReadyFileUpload);
    if(downloadEditedFileBtn) downloadEditedFileBtn.addEventListener('click', downloadEditedReadyFile);
    if(clearReadyFileBtn) clearReadyFileBtn.addEventListener('click', clearReadyFileEdit);
    if(openEvidenceFileBtn) openEvidenceFileBtn.addEventListener('click', () => evidenceFileInput.click());
    if(evidenceFileInput) evidenceFileInput.addEventListener('change', handleEvidenceFileUpload);
    if(openGroupFileBtn) openGroupFileBtn.addEventListener('click', () => groupFileInput.click());
    if(groupFileInput) groupFileInput.addEventListener('change', handleGroupFileUpload);
    if(showQualityReportBtn) showQualityReportBtn.addEventListener('click', () => setReportMode('quality'));
    if(showGeneralReportBtn) showGeneralReportBtn.addEventListener('click', () => setReportMode('general'));
    if(addGeneralSectionBtn) addGeneralSectionBtn.addEventListener('click', () => addGeneralSection('Nova seção'));
    if(generateGeneralReportBtn) generateGeneralReportBtn.addEventListener('click', generateGeneralWordDocument);
    if(addGeneralDateBtn) addGeneralDateBtn.addEventListener('click', () => addGeneralDate());
    if(openGeneralParticipantPhotoBtn) openGeneralParticipantPhotoBtn.addEventListener('click', () => generalParticipantPhotoInput.click());
    if(generalParticipantPhotoInput) generalParticipantPhotoInput.addEventListener('change', handleGeneralParticipantPhotoUpload);
    if(openGeneralReadyFileBtn) openGeneralReadyFileBtn.addEventListener('click', () => generalReadyFileInput.click());
    if(generalReadyFileInput) generalReadyFileInput.addEventListener('change', handleGeneralReadyFileUpload);
    if(clearGeneralReadyFileBtn) clearGeneralReadyFileBtn.addEventListener('click', clearGeneralReadyFile);
    if(closeImageLightboxBtn) closeImageLightboxBtn.addEventListener('click', closeImageLightbox);
    if(imageLightbox) imageLightbox.addEventListener('click', event => { if (event.target === imageLightbox) closeImageLightbox(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && imageLightbox && !imageLightbox.hidden) closeImageLightbox(); });

    evaluationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const allRows = Array.from(tableBody.querySelectorAll('tr:not(.section-header):not(.theme-header)'));
        if (allRows.length === 0) { alert('Filtre por um responsável.'); return; }
        generateMinutes(allRows);
    });

    openEvidenceCameraBtn.addEventListener('click', () => openCamera('evidence'));
    openGroupCameraBtn.addEventListener('click', () => openCamera('group'));
    if(closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    captureBtn.addEventListener('click', capturePhoto);
    flipCameraBtn.addEventListener('click', () => { currentFacingMode = (currentFacingMode === 'user') ? 'environment' : 'user'; startStream(); });
    useSinglePhotoBtn.addEventListener('click', useSingleCapturedPhoto);
    retakeSinglePhotoBtn.addEventListener('click', retakeSinglePhoto);
    doneMultiShotBtn.addEventListener('click', saveMultiShotPhotos);

    addGeneralSection('Observações');
    addGeneralDate();
    loadDataAndInitialize();
});
