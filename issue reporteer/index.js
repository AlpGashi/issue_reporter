
    // ========== VARIABLA (let, const) ==========
    let problems = [];
    let isAdmin = false;
    const ADMIN_PASSWORD = "admin123";
    
    // ========== SELEKTORËT DOM ==========
    const problemForm = document.getElementById('problemForm');
    const problemsList = document.getElementById('problemsList');
    const adminProblemsList = document.getElementById('adminProblemsList');
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    const notification = document.getElementById('notification');
    const filterType = document.getElementById('filterType');
    const filterStatus = document.getElementById('filterStatus');
    const clearFilters = document.getElementById('clearFilters');
    const loginAdminBtn = document.getElementById('loginAdmin');
    const adminPanel = document.getElementById('adminPanel');
    const photoInput = document.getElementById('photo');
    const photoPreview = document.getElementById('photoPreview');
    
    // ========== FUNKSIONET ==========
    
    // Funksioni për të shfaqur njoftimet
    function showNotification(message, type = 'info') {
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Funksioni për të ruajtur problemet në LocalStorage
    function saveProblemsToStorage() {
        try {
            localStorage.setItem('problems', JSON.stringify(problems));
        } catch (error) {
            console.error('Gabim gjatë ruajtjes:', error);
            showNotification('Gabim gjatë ruajtjes së të dhënave', 'error');
        }
    }
    
    // Funksioni për të ngarkuar problemet nga LocalStorage
    function loadProblemsFromStorage() {
        try {
            const storedProblems = localStorage.getItem('problems');
            if (storedProblems) {
                problems = JSON.parse(storedProblems);
            }
        } catch (error) {
            console.error('Gabim gjatë ngarkimit:', error);
        }
    }
    
    // Funksioni për të gjeneruar ID unike
    function generateProblemId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    // Funksioni për të formatuar datën
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('sq-AL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    // Funksioni për të marrë emrin e llojit të problemit
    function getProblemTypeName(type) {
        const typeNames = {
            'ujë': 'Problem me ujin',
            'rrymë': 'Problem me rrymën elektrike',
            'ashensor': 'Problem me ashensorin',
            'ndriçim': 'Problem me ndriçimin publik',
            'rrugë': 'Problem me rrugën',
            'mirëmbajtje': 'Problem me mirëmbajtjen',
            'tjetër': 'Problem tjetër'
        };
        
        return typeNames[type] || 'Problem i panjohur';
    }
    
    // Funksioni për të marrë ikonën e problemit
    function getProblemIcon(type) {
        const icons = {
            'ujë': 'fa-tint',
            'rrymë': 'fa-bolt',
            'ashensor': 'fa-elevator',
            'ndriçim': 'fa-lightbulb',
            'rrugë': 'fa-road',
            'mirëmbajtje': 'fa-broom',
            'tjetër': 'fa-exclamation-triangle'
        };
        
        return icons[type] || 'fa-exclamation-circle';
    }
    
    // Funksioni për të krijuar një problem të ri
    function createProblem(data) {
        const newProblem = {
            id: generateProblemId(),
            type: data.type,
            address: data.address,
            description: data.description,
            reporterName: data.reporterName,
            reporterPhone: data.reporterPhone || '',
            dateReported: new Date().toISOString(),
            status: 'reported',
            comments: [],
            photo: data.photo || null
        };
        
        problems.push(newProblem);
        saveProblemsToStorage();
        showNotification('Problemi u raportua me sukses!', 'success');
        renderProblemsList();
        
        if (isAdmin) {
            renderAdminProblemsList();
        }
        
        return newProblem;
    }
    
    // Funksioni për të gjetur një problem me ID
    function findProblemById(id) {
        return problems.find(problem => problem.id === id);
    }
    
    // Funksioni për të përditësuar statusin e problemit
    function updateProblemStatus(id, newStatus) {
        const problem = findProblemById(id);
        
        if (problem) {
            problem.status = newStatus;
            saveProblemsToStorage();
            showNotification('Statusi u përditësua!', 'success');
            renderProblemsList();
            renderAdminProblemsList();
            return true;
        }
        
        return false;
    }
    
    // Funksioni për të shtuar koment
    function addCommentToProblem(id, commentText, author = 'Administratori') {
        const problem = findProblemById(id);
        
        if (problem) {
            const newComment = {
                id: generateProblemId(),
                text: commentText,
                author: author,
                timestamp: new Date().toISOString()
            };
            
            problem.comments.push(newComment);
            saveProblemsToStorage();
            showNotification('Komenti u shtua!', 'success');
            renderProblemsList();
            renderAdminProblemsList();
            return true;
        }
        
        return false;
    }
    
    // Funksioni për të fshirë një problem
    function deleteProblem(id) {
        if (confirm('Jeni i sigurt që doni të fshini këtë problem?')) {
            const initialLength = problems.length;
            problems = problems.filter(problem => problem.id !== id);
            
            if (problems.length < initialLength) {
                saveProblemsToStorage();
                showNotification('Problemi u fshi!', 'success');
                renderProblemsList();
                renderAdminProblemsList();
                return true;
            }
        }
        
        return false;
    }
    
    // Funksioni për të marrë problemet e filtruara
    function getFilteredProblems() {
        let filtered = [...problems];
        
        // Filtro sipas llojit
        if (filterType.value) {
            filtered = filtered.filter(problem => problem.type === filterType.value);
        }
        
        // Filtro sipas statusit
        if (filterStatus.value) {
            filtered = filtered.filter(problem => problem.status === filterStatus.value);
        }
        
        // Rendit sipas datës
        filtered.sort((a, b) => new Date(b.dateReported) - new Date(a.dateReported));
        
        return filtered;
    }
    
    // Funksioni për të renditur statusin e problemit
    function getStatusInfo(status) {
        let text, className;
        
        // Përdorim switch statement
        switch (status) {
            case 'reported':
                text = 'Sapo raportuar';
                className = 'status-reported';
                break;
            case 'in-progress':
                text = 'Duke u trajtuar';
                className = 'status-in-progress';
                break;
            case 'resolved':
                text = 'Zgjidhur';
                className = 'status-resolved';
                break;
            default:
                text = 'I panjohur';
                className = 'status-reported';
        }
        
        return { text, className };
    }
    
    // Funksioni për të renditur listën e problemeve
    function renderProblemsList() {
        const filteredProblems = getFilteredProblems();
        
        if (filteredProblems.length === 0) {
            problemsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <h3>Nuk ka probleme për të shfaqur</h3>
                    <p>Përdorni formularin për të raportuar një problem të ri</p>
                </div>
            `;
            return;
        }
        
        problemsList.innerHTML = filteredProblems.map(problem => {
            const statusInfo = getStatusInfo(problem.status);
            const typeName = getProblemTypeName(problem.type);
            const icon = getProblemIcon(problem.type);
            
            return `
                <div class="problem-item" data-id="${problem.id}">
                    <div class="problem-header">
                        <div class="problem-title">
                            <i class="fas ${icon}"></i> 
                            ${typeName}
                            <span class="status-badge ${statusInfo.className}">${statusInfo.text}</span>
                        </div>
                        <div class="problem-date">${formatDate(problem.dateReported)}</div>
                    </div>
                    
                    <div class="problem-address">
                        <i class="fas fa-map-marker-alt"></i> ${problem.address}
                    </div>
                    
                    <div class="problem-description">
                        <strong>Përshkrimi:</strong> ${problem.description}
                    </div>
                    
                    <div class="problem-reporter">
                        <strong>Raportuar nga:</strong> ${problem.reporterName}
                        ${problem.reporterPhone ? `(${problem.reporterPhone})` : ''}
                    </div>
                    
                    ${renderComments(problem.comments)}
                    ${renderPhoto(problem.photo)}
                </div>
            `;
        }).join('');
    }
    
    // Funksioni për të renditur komentet
    function renderComments(comments) {
        if (comments.length === 0) return '';
        
        return `
            <div class="comment-section">
                <strong><i class="fas fa-comments"></i> Komente (${comments.length}):</strong>
                ${comments.map(comment => `
                    <div class="comment">
                        <div class="comment-header">
                            <span class="comment-author">${comment.author}</span>
                            <span class="comment-time">${formatDate(comment.timestamp)}</span>
                        </div>
                        <div class="comment-text">${comment.text}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    // Funksioni për të renditur foton
    function renderPhoto(photo) {
        if (!photo) return '';
        
        return `
            <div style="margin-top: 10px;">
                <strong><i class="fas fa-camera"></i> Foto e ngarkuar:</strong><br>
                <img src="${photo}" style="max-width: 200px; border-radius: 5px; margin-top: 5px;">
            </div>
        `;
    }
    
    // Funksioni për të renditur panelin e administratorit
    function renderAdminProblemsList() {
        if (!isAdmin) return;
        
        const filteredProblems = getFilteredProblems();
        
        if (filteredProblems.length === 0) {
            adminProblemsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <h3>Nuk ka probleme për të shfaqur</h3>
                </div>
            `;
            return;
        }
        
        adminProblemsList.innerHTML = filteredProblems.map(problem => {
            const statusInfo = getStatusInfo(problem.status);
            const typeName = getProblemTypeName(problem.type);
            const icon = getProblemIcon(problem.type);
            
            return `
                <div class="problem-item" data-id="${problem.id}">
                    <div class="problem-header">
                        <div class="problem-title">
                            <i class="fas ${icon}"></i> 
                            ${typeName}
                            <span class="status-badge ${statusInfo.className}">${statusInfo.text}</span>
                        </div>
                        <div class="problem-date">${formatDate(problem.dateReported)}</div>
                    </div>
                    
                    <div class="problem-address">
                        <i class="fas fa-map-marker-alt"></i> ${problem.address}
                    </div>
                    
                    <div class="problem-description">
                        <strong>Përshkrimi:</strong> ${problem.description}
                    </div>
                    
                    <div class="problem-reporter">
                        <strong>Raportuar nga:</strong> ${problem.reporterName}
                        ${problem.reporterPhone ? `(${problem.reporterPhone})` : ''}
                    </div>
                    
                    <div class="admin-controls">
                        <div class="form-group">
                            <label>Ndrysho statusin:</label>
                            <select class="status-select" data-id="${problem.id}" style="width: auto; display: inline-block; margin-right: 10px;">
                                <option value="reported" ${problem.status === 'reported' ? 'selected' : ''}>Sapo raportuar</option>
                                <option value="in-progress" ${problem.status === 'in-progress' ? 'selected' : ''}>Duke u trajtuar</option>
                                <option value="resolved" ${problem.status === 'resolved' ? 'selected' : ''}>Zgjidhur</option>
                            </select>
                            
                            <button class="btn-small update-status" data-id="${problem.id}">
                                <i class="fas fa-sync-alt"></i> Përditëso
                            </button>
                            
                            <button class="btn-small btn-danger delete-problem" data-id="${problem.id}" style="margin-left: 10px;">
                                <i class="fas fa-trash"></i> Fshi
                            </button>
                        </div>
                        
                        <div class="form-group">
                            <label>Shto koment:</label>
                            <div style="display: flex; gap: 10px;">
                                <input type="text" class="comment-input" data-id="${problem.id}" placeholder="Shkruani komentin këtu..." style="flex: 1;">
                                <button class="btn-small btn-success add-comment" data-id="${problem.id}">
                                    <i class="fas fa-plus"></i> Shto
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    ${renderComments(problem.comments)}
                    ${renderPhoto(problem.photo)}
                </div>
            `;
        }).join('');
        
        // Shtojmë event listeners për admin
        attachAdminEventListeners();
    }
    
    // Funksioni për të lidhur event listeners për admin
    function attachAdminEventListeners() {
        // Përditësimi i statusit
        document.querySelectorAll('.update-status').forEach(button => {
            button.addEventListener('click', function() {
                const problemId = this.getAttribute('data-id');
                const select = document.querySelector(`.status-select[data-id="${problemId}"]`);
                
                if (select && problemId) {
                    updateProblemStatus(problemId, select.value);
                }
            });
        });
        
        // Shtimi i komentit
        document.querySelectorAll('.add-comment').forEach(button => {
            button.addEventListener('click', function() {
                const problemId = this.getAttribute('data-id');
                const input = document.querySelector(`.comment-input[data-id="${problemId}"]`);
                
                if (input && input.value.trim() && problemId) {
                    addCommentToProblem(problemId, input.value.trim());
                    input.value = '';
                } else {
                    showNotification('Ju lutem shkruani një koment', 'error');
                }
            });
        });
        
        // Fshirja e problemit
        document.querySelectorAll('.delete-problem').forEach(button => {
            button.addEventListener('click', function() {
                const problemId = this.getAttribute('data-id');
                
                if (problemId) {
                    deleteProblem(problemId);
                }
            });
        });
    }
    
    // Funksioni për të ndryshuar tab-et
    function switchTab(tabName) {
        // Hiq klasën active
        tabs.forEach(tab => tab.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Shto klasën active
        const selectedTab = document.querySelector(`.tab[data-tab="${tabName}"]`);
        const selectedContent = document.getElementById(`${tabName}-tab`);
        
        if (selectedTab) selectedTab.classList.add('active');
        if (selectedContent) selectedContent.classList.add('active');
        
        // Nëse jemi në admin panel, rifresko listën
        if (tabName === 'admin' && isAdmin) {
            renderAdminProblemsList();
        }
    }
    
    // Funksioni për të konvertuar foto në base64
    function convertImageToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
    
    // Funksioni për të validuar formën
    function validateForm(data) {
        const required = ['type', 'address', 'description', 'reporterName'];
        
        for (const field of required) {
            if (!data.get(field) || data.get(field).trim() === '') {
                return {
                    valid: false,
                    message: `Ju lutem plotësoni fushën: ${field}`
                };
            }
        }
        
        return { valid: true, message: '' };
    }
    
    // Funksioni për të hyrë si administrator
    function loginAsAdmin(password) {
        if (password === ADMIN_PASSWORD) {
            isAdmin = true;
            adminPanel.style.display = 'block';
            showNotification('Ju keni hyrë si administrator!', 'success');
            renderAdminProblemsList();
            return true;
        } else {
            showNotification('Fjalëkalimi i gabuar!', 'error');
            return false;
        }
    }
    
    // ========== NGJARJE (EVENT LISTENERS) ==========
    
    // Kur faqja ngarkohet
    document.addEventListener('DOMContentLoaded', function() {
        // Ngarko problemet
        loadProblemsFromStorage();
        renderProblemsList();
        
        // Event listener për formën
        problemForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            try {
                const formData = new FormData(this);
                
                // Validimi
                const validation = validateForm(formData);
                if (!validation.valid) {
                    showNotification(validation.message, 'error');
                    return;
                }
                
                // Konverto foton nëse ka
                let photoBase64 = null;
                if (photoInput.files && photoInput.files[0]) {
                    photoBase64 = await convertImageToBase64(photoInput.files[0]);
                }
                
                // Krijo problem të ri
                const problemData = {
                    type: formData.get('type'),
                    address: formData.get('address'),
                    description: formData.get('description'),
                    reporterName: formData.get('reporterName'),
                    reporterPhone: formData.get('reporterPhone'),
                    photo: photoBase64
                };
                
                createProblem(problemData);
                
                // Reset formën
                this.reset();
                photoPreview.style.display = 'none';
                
                // Kaloj në tab-in e problemeve
                switchTab('problems');
                
            } catch (error) {
                console.error('Gabim:', error);
                showNotification('Ndodhi një gabim!', 'error');
            }
        });
        
        // Event listener për tab-et
        tabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const tabName = this.getAttribute('data-tab');
                switchTab(tabName);
            });
        });
        
        // Event listener për filtrat
        filterType.addEventListener('change', renderProblemsList);
        filterStatus.addEventListener('change', renderProblemsList);
        
        // Event listener për pastrimin e filtrave
        clearFilters.addEventListener('click', function() {
            filterType.value = '';
            filterStatus.value = '';
            renderProblemsList();
            
            if (isAdmin) {
                renderAdminProblemsList();
            }
        });
        
        // Event listener për login si admin
        loginAdminBtn.addEventListener('click', function() {
            const password = document.getElementById('adminPassword').value;
            loginAsAdmin(password);
        });
        
        // Event listener për preview të fotos
        photoInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    photoPreview.src = e.target.result;
                    photoPreview.style.display = 'block';
                };
                reader.readAsDataURL(this.files[0]);
            }
        });
        
        // Mundësia për të hyrë si admin me Enter
        document.getElementById('adminPassword').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                loginAsAdmin(this.value);
            }
        });
    });
