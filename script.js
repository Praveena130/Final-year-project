// Initial Data and LocalStorage Helpers
const defaultAdmins = [{ username: 'admin', password: '12345' }];

const STORAGE_KEYS = {
    STUDENTS: 'scp_students',
    COMPANIES: 'scp_companies',
    APPLICATIONS: 'scp_applications',
    PROFILES: 'scp_profiles',
    CURRENT_USER: 'scp_current_user',
    PLACED: 'scp_placed',
    REJECTED: 'scp_rejected'
};

const getData = (key) => JSON.parse(localStorage.getItem(key)) || [];
const setData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// State Management
let currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) || null;

// Template Functions
const Templates = {
    Home: () => `
        <div class="home-container">
            <h1 class="home-title">Smart Campus Placement Portal</h1>
            <p class="home-subtitle">Empowering futures through seamless campus hiring and career development.</p>
            <div class="nav-buttons">
                <button class="nav-btn nav-btn-admin" onclick="Router.navigate('admin-login')">Admin Login</button>
                <button class="nav-btn nav-btn-student" onclick="Router.navigate('student-login')">Student Login</button>
                <button class="nav-btn nav-btn-recruiter" onclick="Router.navigate('recruiter-login')">Recruiter Login</button>
            </div>
        </div>
    `,

    AdminLogin: () => `
        <div class="auth-container">
            <div class="auth-card">
                <h2>Admin Login</h2>
                <form id="adminLoginForm" onsubmit="Auth.login(event, 'admin')">
                    <div class="form-group">
                        <label>Username</label>
                        <input type="text" id="admin_username" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="admin_password" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Login</button>
                    <button type="button" class="btn" style="margin-top: 10px;" onclick="Router.navigate('home')">Back</button>
                </form>
            </div>
        </div>
    `,

    StudentLogin: () => `
        <div class="auth-container">
            <div class="auth-card">
                <h2>Student Login</h2>
                <form id="studentLoginForm" onsubmit="Auth.login(event, 'student')">
                    <div class="form-group">
                        <label>Reg No / Email</label>
                        <input type="text" id="student_id" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="student_password" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Login</button>
                    <button type="button" class="btn" style="margin-top: 10px;" onclick="Router.navigate('home')">Back</button>
                </form>
            </div>
        </div>
    `,

    AdminDashboard: (content = 'home') => {
        if (!content) content = 'home';
        const students = getData(STORAGE_KEYS.STUDENTS);
        const companies = getData(STORAGE_KEYS.COMPANIES);
        const applications = getData(STORAGE_KEYS.APPLICATIONS);

        const mainContent = {
            home: `
                <div class="card-grid">
                    <div class="dashboard-card" onclick="Router.navigate('admin-dashboard', 'students')">
                        <div class="card-title">Number of Students</div>
                        <div class="card-value">${students.length}</div>
                    </div>
                    <div class="dashboard-card" onclick="Router.navigate('admin-dashboard', 'companies')">
                        <div class="card-title">Number of Companies</div>
                        <div class="card-value">${companies.length}</div>
                    </div>
                    <div class="dashboard-card" onclick="Router.navigate('admin-dashboard', 'placed')">
                        <div class="card-title">Placed Students</div>
                        <div class="card-value">${getData(STORAGE_KEYS.PLACED).length}</div>
                    </div>
                </div>
            `,
            students: `
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px; align-items: center;">
                    <h2>Students Management</h2>
                    <button class="btn btn-secondary" style="width: auto;" onclick="UI.showModal('student')">Add Student</button>
                </div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr><th>Reg No</th><th>Name</th><th>Email</th><th>Password</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            ${students.map(s => `<tr>
                                <td>${s.regNo}</td><td>${s.name}</td><td>${s.email}</td><td>${s.password}</td>
                                <td>
                                    <button class="action-btn edit-btn" onclick="Admin.editStudent('${s.regNo}')">Edit</button>
                                    <button class="action-btn delete-btn" onclick="Admin.deleteStudent('${s.regNo}')">Delete</button>
                                </td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            `,
            companies: `
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px; align-items: center;">
                    <h2>Companies Management</h2>
                    <button class="btn btn-secondary" style="width: auto;" onclick="UI.showModal('company')">Add Company</button>
                </div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr><th>Company Name</th><th>Company ID</th><th>Password</th><th>Role</th><th>Criteria</th><th>Date</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            ${companies.map(c => `<tr>
                                <td>${c.name}</td><td>${c.id}</td><td>${c.password || 'N/A'}</td><td>${c.role}</td><td>${c.criteria}%</td><td>${c.date}</td>
                                <td>
                                    <button class="action-btn delete-btn" onclick="Admin.deleteCompany('${c.id}')">Delete</button>
                                </td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            `,
            placed: `
                <h2>Placed Students</h2>
                <div class="table-container" style="margin-top: 20px;">
                    <table>
                        <thead>
                            <tr><th>Reg No</th><th>Name</th><th>Company</th><th>Role</th><th>Selection Date</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            ${getData(STORAGE_KEYS.PLACED).map(p => {
                const stud = students.find(s => s.regNo === p.studentId);
                const comp = companies.find(c => c.id === p.companyId);
                return `<tr>
                                    <td>${p.studentId}</td><td>${stud?.name || 'N/A'}</td>
                                    <td>${comp?.name || 'N/A'}</td><td>${comp?.role || 'N/A'}</td><td>${p.selectionDate}</td>
                                    <td>
                                        <button class="action-btn" style="background: var(--primary); color: white;" onclick="Router.navigate('feedback', '${p.studentId}')">Admin Feedback</button>
                                    </td>
                                </tr>`;
            }).join('')}
                        </tbody>
                    </table>
                </div>
            `
        };

        return `
            <div class="dashboard-container">
                <div class="sidebar">
                    <div class="sidebar-header"><h3>Admin Portal</h3></div>
                    <ul class="sidebar-menu">
                        <li class="${content === 'home' ? 'active' : ''}" onclick="Router.navigate('admin-dashboard', 'home')">Home</li>
                        <li class="${content === 'students' ? 'active' : ''}" onclick="Router.navigate('admin-dashboard', 'students')">Students</li>
                        <li class="${content === 'companies' ? 'active' : ''}" onclick="Router.navigate('admin-dashboard', 'companies')">Companies</li>
                        <li class="${content === 'placed' ? 'active' : ''}" onclick="Router.navigate('admin-dashboard', 'placed')">Placed Students</li>
                        <li onclick="Auth.logout()">Logout</li>
                    </ul>
                </div>
                <div class="main-area">${mainContent[content] || '<h2>Page Not Found</h2>'}</div>
            </div>
            <div id="modalContainer"></div>
        `;
    },

    StudentDashboard: (content = 'home') => {
        if (!content) content = 'home';
        if (!currentUser) return Templates.Home();
        const profile = getData(STORAGE_KEYS.PROFILES).find(p => p.regNo === currentUser.regNo) || {};
        const companies = getData(STORAGE_KEYS.COMPANIES);
        const myApps = getData(STORAGE_KEYS.APPLICATIONS).filter(a => a.studentId === currentUser.regNo);

        const mainContent = {
            home: `
                <div class="home-hero" style="background: var(--white); padding: 50px; border-radius: 20px; box-shadow: var(--shadow);">
                    <h1 style="color: var(--primary); margin-bottom: 20px;">Hello, ${currentUser.name}!</h1>
                    <p>Welcome to your placement dashboard. Keep your profile updated and track your applications.</p>
                </div>
            `,
            profile: `
                <div class="auth-card" style="max-width: 600px; margin: 0 auto;">
                    <h2 style="margin-bottom: 20px;">My Profile</h2>
                    <form onsubmit="Student.saveProfile(event)">
                        <div class="form-group"><label>Name</label><input type="text" id="p_name" value="${profile.name || currentUser.name}" required></div>
                        <div class="form-group"><label>Email</label><input type="email" id="p_email" value="${profile.email || currentUser.email}" required></div>
                        <div class="form-group"><label>Department</label><input type="text" id="p_dept" value="${profile.dept || ''}" required></div>
                        <div class="form-group"><label>Phone</label><input type="tel" id="p_phone" value="${profile.phone || ''}" required></div>
                        <div class="form-group"><label>Skills</label><input type="text" id="p_skills" value="${profile.skills || ''}" placeholder="Java, Python, JS..."></div>
                        <button type="submit" class="btn btn-primary">Save Profile</button>
                    </form>
                </div>
            `,
            password: Templates.PasswordChange(),
            companies: `
                <h2>New Company Opportunities</h2>
                <div class="table-container" style="margin-top: 20px;">
                    <table>
                        <thead>
                            <tr><th>Company</th><th>Role</th><th>Criteria</th><th>Date</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            ${companies.map(c => {
                const applied = myApps.some(a => a.companyId === c.id);
                return `<tr>
                                    <td>${c.name}</td><td>${c.role}</td><td>${c.criteria}%</td><td>${c.date}</td>
                                    <td>
                                        ${applied ? '<span style="color: green; font-weight: 600;">Applied</span>' :
                        `<button class="action-btn apply-btn" onclick="Student.apply('${c.id}')">Apply Now</button>`}
                                    </td>
                                </tr>`;
            }).join('')}
                        </tbody>
                    </table>
                </div>
            `,
            performance: `
                <h2>My Applications</h2>
                <div class="table-container" style="margin-top: 20px;">
                    <table>
                        <thead>
                            <tr><th>Company</th><th>Role</th><th>Applied Date</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                            ${myApps.map(a => {
                const c = companies.find(comp => comp.id === a.companyId);
                const isPlaced = getData(STORAGE_KEYS.PLACED).some(p => p.studentId === currentUser.regNo && p.companyId === a.companyId);
                const isRejected = getData(STORAGE_KEYS.REJECTED).some(r => r.studentId === currentUser.regNo && r.companyId === a.companyId);

                let statusText = 'Under Review';
                let statusColor = 'blue';
                let weight = '400';

                if (isPlaced) {
                    statusText = 'Selected';
                    statusColor = 'green';
                    weight = '600';
                } else if (isRejected) {
                    statusText = 'Rejected';
                    statusColor = '#f56565';
                    weight = '600';
                }

                return `<tr>
                                    <td>${c?.name || 'N/A'}</td><td>${c?.role || 'N/A'}</td>
                                    <td>${a.appliedDate}</td><td><span style="color: ${statusColor}; font-weight: ${weight};">${statusText}</span></td>
                                </tr>`;
            }).join('')}
                        </tbody>
                    </table>
                </div>
            `,
            feedback: `
                <h2>Company Feedback</h2>
                <div class="feedback-grid" style="margin-top: 20px;">
                    ${(profile.recruiterFeedback || []).length === 0 ?
                    '<div class="dashboard-card" style="text-align: center; color: #a0aec0;">No recruiter feedback received yet.</div>' :
                    profile.recruiterFeedback.map(f => `
                            <div class="dashboard-card" style="margin-bottom: 20px; cursor: default; border-bottom: 4px solid var(--secondary);">
                                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                                    <h3 style="color: var(--primary);">${f.companyName}</h3>
                                    <span style="font-size: 0.8rem; color: #a0aec0;">Recruiter ID: ${f.recruiterId}</span>
                                </div>
                                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 15px;">
                                    <div style="font-size: 0.9rem;"><strong>Technical:</strong> ${f.tech}</div>
                                    <div style="font-size: 0.9rem;"><strong>Communication:</strong> ${f.comm}</div>
                                    <div style="font-size: 0.9rem;"><strong>Enthusiasm:</strong> ${f.enth}</div>
                                    <div style="font-size: 0.9rem;"><strong>Impression:</strong> ${f.impress}</div>
                                </div>
                                <div style="border-top: 1px solid var(--gray-200); padding-top: 15px;">
                                    <p style="font-style: italic; color: #4a5568;">"${f.comments || 'No specific comments provided.'}"</p>
                                </div>
                            </div>
                        `).join('')
                }
                </div>
            `
        };

        const finalContent = mainContent[content] || '<h2>Page Not Found</h2>';

        return `
            <div class="dashboard-container">
                <div class="sidebar">
                    <div class="sidebar-header"><h3>Student Portal</h3></div>
                    <ul class="sidebar-menu">
                        <li class="${content === 'home' ? 'active' : ''}" onclick="Router.navigate('student-dashboard', 'home')">Home</li>
                        <li class="${content === 'profile' ? 'active' : ''}" onclick="Router.navigate('student-dashboard', 'profile')">My Profile</li>
                        <li class="${content === 'companies' ? 'active' : ''}" onclick="Router.navigate('student-dashboard', 'companies')">New Companies</li>
                        <li class="${content === 'performance' ? 'active' : ''}" onclick="Router.navigate('student-dashboard', 'performance')">My Applications</li>
                        <li class="${content === 'feedback' ? 'active' : ''}" onclick="Router.navigate('student-dashboard', 'feedback')">Company Feedback</li>
                        <li class="${content === 'password' ? 'active' : ''}" onclick="Router.navigate('student-dashboard', 'password')">Change Password</li>
                        <li onclick="Auth.logout()">Logout</li>
                    </ul>
                </div>
                <div class="main-area">${finalContent}</div>
            </div>
        `;
    },

    FeedbackForm: (studentId, companyName) => `
        <div class="auth-container">
            <div class="auth-card" style="max-width: 500px;">
                <h2>Recruiter Feedback</h2>
                <p style="margin-bottom: 20px;">Feedback for Student ID: ${studentId}</p>
                <form onsubmit="Admin.sendFeedback(event, '${studentId}')">
                    <div class="form-group">
                        <label>Technical Skill</label>
                        <select id="f_tech"><option>Very Good</option><option>Good</option><option>Poor</option></select>
                    </div>
                    <div class="form-group">
                        <label>Candidate Enthusiasm</label>
                        <select id="f_enth"><option>Very Good</option><option>Good</option><option>Poor</option></select>
                    </div>
                    <div class="form-group">
                        <label>Overall Impression</label>
                        <select id="f_impress"><option>Very Good</option><option>Good</option><option>Poor</option></select>
                    </div>
                    <div class="form-group">
                        <label>Comments</label>
                        <textarea id="f_comments" rows="3"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Send Feedback</button>
                    <button type="button" class="btn" style="margin-top:10px" onclick="Router.navigate('admin-dashboard', 'placed')">Cancel</button>
                </form>
            </div>
        </div>
    `,

    PasswordChange: () => `
        <div class="auth-card" style="max-width: 400px; margin: 0 auto;">
            <h2>Change Password</h2>
            <form onsubmit="Student.changePassword(event)">
                <div class="form-group"><label>New Password</label><input type="password" id="new_pass" required></div>
                <div class="form-group"><label>Confirm Password</label><input type="password" id="conf_pass" required></div>
                <button type="submit" class="btn btn-primary">Update Password</button>
            </form>
        </div>
    `,

    RecruiterLogin: () => `
        <div class="auth-container">
            <div class="auth-card">
                <h2>Recruiter Login</h2>
                <form id="recruiterLoginForm" onsubmit="Auth.login(event, 'recruiter')">
                    <div class="form-group">
                        <label>Company ID</label>
                        <input type="text" id="recruiter_id" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="recruiter_password" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Login</button>
                    <button type="button" class="btn" style="margin-top: 10px;" onclick="Router.navigate('home')">Back</button>
                </form>
            </div>
        </div>
    `,

    RecruiterDashboard: (content = 'home') => {
        if (!content) content = 'home';
        if (!currentUser) return Templates.Home();

        const students = getData(STORAGE_KEYS.STUDENTS);
        const companies = getData(STORAGE_KEYS.COMPANIES);
        const applications = getData(STORAGE_KEYS.APPLICATIONS);
        const placed = getData(STORAGE_KEYS.PLACED);
        const profiles = getData(STORAGE_KEYS.PROFILES);

        // Filter applications for THIS recruiter's company
        const myApplications = applications.filter(a => a.companyId === currentUser.id);
        const myPlacedCount = placed.filter(p => p.companyId === currentUser.id).length;

        const mainContent = {
            home: `
                <div class="home-hero" style="background: var(--white); padding: 50px; border-radius: 20px; box-shadow: var(--shadow); margin-bottom: 30px;">
                    <h1 style="color: var(--primary); margin-bottom: 20px;">Welcome, ${currentUser.name}</h1>
                    <p>Manage your recruitment process effectively.</p>
                </div>
                <div class="card-grid">
                    <div class="dashboard-card" onclick="Router.navigate('recruiter-dashboard', 'applied')">
                        <div class="card-title">Number of Students Applied</div>
                        <div class="card-value">${myApplications.length}</div>
                    </div>
                    <div class="dashboard-card">
                        <div class="card-title">Company Role</div>
                        <div class="card-value" style="font-size: 1.5rem;">${currentUser.role}</div>
                    </div>
                    <div class="dashboard-card">
                        <div class="card-title">Recruitment Date</div>
                        <div class="card-value" style="font-size: 1.5rem;">${currentUser.date}</div>
                    </div>
                </div>
            `,
            profile: `
                <div class="auth-card" style="max-width: 600px; margin: 0 auto;">
                    <h2 style="margin-bottom: 20px;">Company Profile</h2>
                    <form onsubmit="Recruiter.updateProfile(event)">
                        <div class="form-group"><label>Company Name</label><input type="text" id="cp_name" value="${currentUser.name}" required></div>
                        <div class="form-group"><label>Company ID</label><input type="text" id="cp_id" value="${currentUser.id}" readonly></div>
                        <div class="form-group"><label>Criteria (%)</label><input type="number" id="cp_crit" value="${currentUser.criteria}" required></div>
                        <div class="form-group"><label>Role</label><input type="text" id="cp_role" value="${currentUser.role}" required></div>
                        <div class="form-group"><label>Date</label><input type="date" id="cp_date" value="${currentUser.date}" required></div>
                        <button type="submit" class="btn btn-primary">Update Profile</button>
                    </form>
                </div>
            `,
            applied: `
                <h2>Applied Students</h2>
                <div class="table-container" style="margin-top: 20px;">
                    <table>
                        <thead>
                            <tr><th>Register Number</th><th>Name</th><th>Email</th><th>Degree</th><th>Skills</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            ${myApplications.map(app => {
                const stud = students.find(s => s.regNo === app.studentId);
                const prof = profiles.find(p => p.regNo === app.studentId) || {};
                const isPlaced = placed.some(p => p.studentId === app.studentId && p.companyId === currentUser.id);
                const isRejected = getData(STORAGE_KEYS.REJECTED).some(r => r.studentId === app.studentId && r.companyId === currentUser.id);
                return `<tr>
                                    <td>${app.studentId}</td>
                                    <td>${stud?.name || 'N/A'}</td>
                                    <td>${stud?.email || 'N/A'}</td>
                                    <td>${prof.dept || 'N/A'}</td>
                                    <td>${prof.skills || 'N/A'}</td>
                                    <td>
                                        ${isPlaced ? '<span style="color: green; font-weight: 600;">Selected</span>' :
                        isRejected ? '<span style="color: #f56565; font-weight: 600;">Rejected</span>' :
                            `<button class="action-btn" style="background: var(--primary); color: white;" onclick="Recruiter.selectStudent('${app.studentId}')">Select</button>
                                         <button class="action-btn" style="background: #f56565; color: white;" onclick="Recruiter.rejectStudent('${app.studentId}')">Reject</button>`}
                                        <button class="action-btn" style="background: #e53e3e; color: white; margin-top: 5px;" onclick="Recruiter.deleteApplication('${app.studentId}')">Delete</button>
                                    </td>
                                </tr>`;
            }).join('')}
                        </tbody>
                    </table>
                </div>
            `,
            feedback: `
                <h2>Give Feedback</h2>
                <div class="table-container" style="margin-top: 20px;">
                    <table>
                        <thead>
                            <tr><th>Reg No</th><th>Name</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            ${placed.filter(p => p.companyId === currentUser.id).map(p => {
                const stud = students.find(s => s.regNo === p.studentId);
                return `<tr>
                                    <td>${p.studentId}</td>
                                    <td>${stud?.name || 'N/A'}</td>
                                    <td>
                                        <button class="action-btn" style="background: var(--secondary); color: white;" onclick="Router.navigate('recruiter-feedback', '${p.studentId}')">Give Feedback</button>
                                    </td>
                                </tr>`;
            }).join('')}
                        </tbody>
                    </table>
                </div>
            `,
            placed: `
                <h2>Placed Students</h2>
                <div class="table-container" style="margin-top: 20px;">
                    <table>
                        <thead>
                            <tr><th>Reg No</th><th>Name</th><th>Email</th><th>Role</th><th>Selection Date</th></tr>
                        </thead>
                        <tbody>
                            ${placed.filter(p => p.companyId === currentUser.id).map(p => {
                const stud = students.find(s => s.regNo === p.studentId);
                return `<tr>
                                    <td>${p.studentId}</td>
                                    <td>${stud?.name || 'N/A'}</td>
                                    <td>${stud?.email || 'N/A'}</td>
                                    <td>${currentUser.role}</td>
                                    <td>${p.selectionDate}</td>
                                </tr>`;
            }).join('')}
                        </tbody>
                    </table>
                </div>
            `
        };

        return `
            <div class="dashboard-container">
                <div class="sidebar">
                    <div class="sidebar-header"><h3>Recruiter Portal</h3></div>
                    <ul class="sidebar-menu">
                        <li class="${content === 'home' ? 'active' : ''}" onclick="Router.navigate('recruiter-dashboard', 'home')">Home</li>
                        <li class="${content === 'profile' ? 'active' : ''}" onclick="Router.navigate('recruiter-dashboard', 'profile')">Company Profile</li>
                        <li class="${content === 'applied' ? 'active' : ''}" onclick="Router.navigate('recruiter-dashboard', 'applied')">Applied Students</li>
                        <li class="${content === 'placed' ? 'active' : ''}" onclick="Router.navigate('recruiter-dashboard', 'placed')">Placed Students</li>
                        <li class="${content === 'feedback' ? 'active' : ''}" onclick="Router.navigate('recruiter-dashboard', 'feedback')">Give Feedback</li>
                        <li onclick="Auth.logout()">Logout</li>
                    </ul>
                </div>
                <div class="main-area">${mainContent[content] || '<h2>Page Not Found</h2>'}</div>
            </div>
        `;
    },

    RecruiterFeedback: (studentId) => `
        <div class="auth-container">
            <div class="auth-card" style="max-width: 500px;">
                <h2>Candidate Feedback</h2>
                <p style="margin-bottom: 20px;">Feedback for Student ID: ${studentId}</p>
                <form onsubmit="Recruiter.sendFeedback(event, '${studentId}')">
                    <div class="form-group">
                        <label>Technical Skills</label>
                        <select id="rf_tech"><option>Very Good</option><option>Good</option><option>Poor</option></select>
                    </div>
                    <div class="form-group">
                        <label>Communication Skills</label>
                        <select id="rf_comm"><option>Very Good</option><option>Good</option><option>Poor</option></select>
                    </div>
                    <div class="form-group">
                        <label>Candidate Enthusiasm</label>
                        <select id="rf_enth"><option>Very Good</option><option>Good</option><option>Poor</option></select>
                    </div>
                     <div class="form-group">
                        <label>Overall Impression</label>
                        <select id="rf_impress"><option>Very Good</option><option>Good</option><option>Poor</option></select>
                    </div>
                    <div class="form-group">
                        <label>Comments (Textarea)</label>
                        <textarea id="rf_comments" rows="3"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Send Feedback</button>
                    <button type="button" class="btn" style="margin-top:10px" onclick="Router.navigate('recruiter-dashboard', 'feedback')">Cancel</button>
                </form>
            </div>
        </div>
    `
};

// Router
const Router = {
    navigate: (view, subView = null) => {
        const app = document.getElementById('app');
        if (!app) return console.error('App container not found');

        try {
            if (view === 'home') app.innerHTML = Templates.Home();
            else if (view === 'admin-login') app.innerHTML = Templates.AdminLogin();
            else if (view === 'student-login') app.innerHTML = Templates.StudentLogin();
            else if (view === 'admin-dashboard') app.innerHTML = Templates.AdminDashboard(subView);
            else if (view === 'student-dashboard') app.innerHTML = Templates.StudentDashboard(subView);
            else if (view === 'recruiter-dashboard') app.innerHTML = Templates.RecruiterDashboard(subView);
            else if (view === 'recruiter-login') app.innerHTML = Templates.RecruiterLogin();
            else if (view === 'feedback') app.innerHTML = Templates.FeedbackForm(subView);
            else if (view === 'recruiter-feedback') app.innerHTML = Templates.RecruiterFeedback(subView);
        } catch (err) {
            console.error('Rendering Error:', err);
            app.innerHTML = `<div style="padding:20px; color:red;">Error: ${err.message}</div>`;
        }
    }
};

// Auth
const Auth = {
    login: (e, role) => {
        e.preventDefault();
        if (role === 'admin') {
            const user = document.getElementById('admin_username').value;
            const pass = document.getElementById('admin_password').value;
            if (user === 'admin' && pass === '12345') {
                currentUser = { role: 'admin', username: 'admin' };
                setData(STORAGE_KEYS.CURRENT_USER, currentUser);
                Router.navigate('admin-dashboard');
            } else alert('Invalid Admin Credentials');
        } else if (role === 'student') {
            const id = document.getElementById('student_id').value;
            const pass = document.getElementById('student_password').value;
            const students = getData(STORAGE_KEYS.STUDENTS);
            const user = students.find(s => (s.regNo === id || s.email === id) && s.password === pass);
            if (user) {
                currentUser = { ...user, role: 'student' };
                setData(STORAGE_KEYS.CURRENT_USER, currentUser);
                Router.navigate('student-dashboard');
            } else alert('Invalid Student Credentials');
        } else if (role === 'recruiter') {
            const id = document.getElementById('recruiter_id').value;
            const pass = document.getElementById('recruiter_password').value;
            const companies = getData(STORAGE_KEYS.COMPANIES);
            const user = companies.find(c => c.id === id && c.password === pass);
            if (user) {
                currentUser = { ...user, role: 'recruiter' };
                setData(STORAGE_KEYS.CURRENT_USER, currentUser);
                Router.navigate('recruiter-dashboard');
            } else alert('Invalid Credentials');
        }
    },
    logout: () => {
        currentUser = null;
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        Router.navigate('home');
    }
};

// UI Helpers (Modals)
const UI = {
    showModal: (type, data = null) => {
        const container = document.getElementById('modalContainer');
        let content = '';
        if (type === 'student') {
            content = `
                <div class="modal">
                    <div class="auth-card" style="max-width: 600px;">
                        <h3 style="margin-bottom: 20px; color: var(--primary);">${data ? 'Edit' : 'Add New'} Student</h3>
                        <form onsubmit="Admin.addStudent(event, ${data ? `'${data.regNo}'` : 'null'})">
                            <div class="form-group">
                                <label>Reg No</label>
                                <input type="text" id="s_reg" value="${data ? data.regNo : ''}" placeholder="e.g. 01BCA2026" required>
                                ${data ? '<small style="color: #a0aec0;">Changing Reg No will update all associated records</small>' : ''}
                            </div>
                            <div class="form-group">
                                <label>Name</label>
                                <input type="text" id="s_name" value="${data ? data.name : ''}" placeholder="Full Name" required>
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" id="s_email" value="${data ? data.email : ''}" placeholder="email@example.com" required>
                            </div>
                            <div class="form-group">
                                <label>Password</label>
                                <input type="text" id="s_pass" value="${data ? data.password : ''}" placeholder="Password" required>
                            </div>
                            <button type="submit" class="btn btn-primary" style="margin-top: 10px;">${data ? 'Update' : 'Add'} Student</button>
                            <button type="button" class="btn" style="margin-top:10px; background: var(--gray-200);" onclick="UI.closeModal()">Cancel</button>
                        </form>
                    </div>
                </div>
            `;
        }
        else if (type === 'company') {
            content = `
                <div class="modal">
                    <div class="auth-card">
                        <h3>${data ? 'Edit' : 'Add New'} Company</h3>
                        <form onsubmit="Admin.addCompany(event)">
                            <div class="form-group"><label>Company Name</label><input type="text" id="c_name" value="${data ? data.name : ''}" required></div>
                            <div class="form-group"><label>Company ID</label><input type="text" id="c_id" value="${data ? data.id : ''}" ${data ? 'readonly' : ''} required></div>
                            <div class="form-group"><label>Criteria (%)</label><input type="number" id="c_crit" value="${data ? data.criteria : ''}" required></div>
                            <div class="form-group"><label>Role</label><input type="text" id="c_role" value="${data ? data.role : ''}" required></div>
                            <div class="form-group"><label>Password</label><input type="password" id="c_pass" value="${data ? data.password : ''}" required></div>
                            <div class="form-group"><label>Date</label><input type="date" id="c_date" value="${data ? data.date : ''}" required></div>
                            <button type="submit" class="btn btn-primary">${data ? 'Update' : 'Add'} Company</button>
                            <button type="button" class="btn" style="margin-top:10px" onclick="UI.closeModal()">Cancel</button>
                        </form>
                    </div>
                </div>
            `;
        }
        container.innerHTML = content;
        container.style.display = 'flex';
    },
    closeModal: () => {
        const container = document.getElementById('modalContainer');
        container.innerHTML = '';
        container.style.display = 'none';
    }
};

// Admin Logic
const Admin = {
    addStudent: (e, oldRegNo) => {
        e.preventDefault();
        const students = getData(STORAGE_KEYS.STUDENTS);
        const newRegNo = document.getElementById('s_reg').value;
        const data = {
            regNo: newRegNo,
            name: document.getElementById('s_name').value,
            email: document.getElementById('s_email').value,
            password: document.getElementById('s_pass').value
        };

        if (oldRegNo) {
            const index = students.findIndex(s => s.regNo === oldRegNo);
            if (index > -1) {
                // If Reg No changed, check for conflicts
                if (newRegNo !== oldRegNo && students.some(s => s.regNo === newRegNo)) {
                    return alert('Error: Student with this Registration Number already exists.');
                }

                // If Reg No changed, cascade update identity
                if (newRegNo !== oldRegNo) {
                    Admin.updateStudentIdentity(oldRegNo, newRegNo);
                }

                students[index] = data;
            }
        } else {
            if (students.some(s => s.regNo === newRegNo)) {
                return alert('Error: Student with this Registration Number already exists.');
            }
            students.push(data);
        }

        setData(STORAGE_KEYS.STUDENTS, students);
        UI.closeModal();
        Router.navigate('admin-dashboard', 'students');
    },
    updateStudentIdentity: (oldId, newId) => {
        const updateStorage = (key, idField) => {
            let items = getData(key);
            items.forEach(item => {
                if (item[idField] === oldId) item[idField] = newId;
            });
            setData(key, items);
        };

        updateStorage(STORAGE_KEYS.APPLICATIONS, 'studentId');
        updateStorage(STORAGE_KEYS.PROFILES, 'regNo');
        updateStorage(STORAGE_KEYS.PLACED, 'studentId');
        updateStorage(STORAGE_KEYS.REJECTED, 'studentId');
    },
    deleteStudent: (regNo) => {
        if (confirm(`Delete student ${regNo}? This will also remove all their applications, profile, and placement records.`)) {
            // 1. Delete from Students list
            let students = getData(STORAGE_KEYS.STUDENTS);
            students = students.filter(s => s.regNo !== regNo);
            setData(STORAGE_KEYS.STUDENTS, students);

            // 2. Cascade Delete: Applications
            let apps = getData(STORAGE_KEYS.APPLICATIONS);
            apps = apps.filter(a => a.studentId !== regNo);
            setData(STORAGE_KEYS.APPLICATIONS, apps);

            // 3. Cascade Delete: Profile
            let profiles = getData(STORAGE_KEYS.PROFILES);
            profiles = profiles.filter(p => p.regNo !== regNo);
            setData(STORAGE_KEYS.PROFILES, profiles);

            // 4. Cascade Delete: Placed Records
            let placed = getData(STORAGE_KEYS.PLACED);
            placed = placed.filter(p => p.studentId !== regNo);
            setData(STORAGE_KEYS.PLACED, placed);

            // 5. Cascade Delete: Rejected Records
            let rejected = getData(STORAGE_KEYS.REJECTED);
            rejected = rejected.filter(r => r.studentId !== regNo);
            setData(STORAGE_KEYS.REJECTED, rejected);

            Router.navigate('admin-dashboard', 'students');
        }
    },
    editStudent: (regNo) => {
        const student = getData(STORAGE_KEYS.STUDENTS).find(s => s.regNo === regNo);
        if (student) UI.showModal('student', student);
    },
    addCompany: (e) => {
        e.preventDefault();
        const companies = getData(STORAGE_KEYS.COMPANIES);
        const data = {
            name: document.getElementById('c_name').value,
            id: document.getElementById('c_id').value,
            criteria: document.getElementById('c_crit').value,
            role: document.getElementById('c_role').value,
            password: document.getElementById('c_pass').value,
            date: document.getElementById('c_date').value
        };
        const index = companies.findIndex(c => c.id === data.id);
        if (index > -1) companies[index] = data;
        else companies.push(data);
        setData(STORAGE_KEYS.COMPANIES, companies);
        UI.closeModal();
        Router.navigate('admin-dashboard', 'companies');
    },
    deleteCompany: (id) => {
        if (confirm(`Delete company ${id}?`)) {
            let companies = getData(STORAGE_KEYS.COMPANIES);
            companies = companies.filter(c => c.id !== id);
            setData(STORAGE_KEYS.COMPANIES, companies);
            Router.navigate('admin-dashboard', 'companies');
        }
    },
    sendFeedback: (e, studentId) => {
        e.preventDefault();
        const profiles = getData(STORAGE_KEYS.PROFILES);
        const pIdx = profiles.findIndex(p => p.regNo === studentId);
        if (pIdx > -1) {
            profiles[pIdx].feedback = {
                tech: document.getElementById('f_tech').value,
                enth: document.getElementById('f_enth').value,
                impress: document.getElementById('f_impress').value,
                comments: document.getElementById('f_comments').value
            };
            setData(STORAGE_KEYS.PROFILES, profiles);
            alert('Feedback Sent Successfully!');
            Router.navigate('admin-dashboard', 'placed');
        } else {
            alert('Student profile not found. Student must save profile once before receiving feedback.');
        }
    }
};

// Student Logic
const Student = {
    saveProfile: (e) => {
        e.preventDefault();
        const profiles = getData(STORAGE_KEYS.PROFILES);
        const index = profiles.findIndex(p => p.regNo === currentUser.regNo);
        const data = {
            regNo: currentUser.regNo,
            name: document.getElementById('p_name').value,
            email: document.getElementById('p_email').value,
            dept: document.getElementById('p_dept').value,
            phone: document.getElementById('p_phone').value,
            skills: document.getElementById('p_skills').value,
            feedback: (index > -1) ? profiles[index].feedback : null
        };
        if (index > -1) profiles[index] = data;
        else profiles.push(data);
        setData(STORAGE_KEYS.PROFILES, profiles);
        alert('Profile saved successfully!');
    },
    apply: (companyId) => {
        const apps = getData(STORAGE_KEYS.APPLICATIONS);
        apps.push({
            studentId: currentUser.regNo,
            companyId: companyId,
            appliedDate: new Date().toLocaleDateString()
        });
        setData(STORAGE_KEYS.APPLICATIONS, apps);
        alert('Successfully Applied!');
        Router.navigate('student-dashboard', 'companies');
    },
    changePassword: (e) => {
        e.preventDefault();
        const np = document.getElementById('new_pass').value;
        const cp = document.getElementById('conf_pass').value;
        if (np !== cp) return alert('Passwords do not match');

        const students = getData(STORAGE_KEYS.STUDENTS);
        const idx = students.findIndex(s => s.regNo === currentUser.regNo);
        students[idx].password = np;
        setData(STORAGE_KEYS.STUDENTS, students);
        alert('Password updated!');
        Router.navigate('student-dashboard', 'home');
    }
};

// Recruiter Logic
const Recruiter = {
    updateProfile: (e) => {
        e.preventDefault();
        const companies = getData(STORAGE_KEYS.COMPANIES);
        const index = companies.findIndex(c => c.id === currentUser.id);
        const updatedData = {
            ...currentUser,
            name: document.getElementById('cp_name').value,
            criteria: document.getElementById('cp_crit').value,
            role: document.getElementById('cp_role').value,
            date: document.getElementById('cp_date').value
        };
        if (index > -1) {
            companies[index] = updatedData;
            setData(STORAGE_KEYS.COMPANIES, companies);
            currentUser = updatedData;
            setData(STORAGE_KEYS.CURRENT_USER, currentUser);
            alert('Profile Updated Successfully!');
            Router.navigate('recruiter-dashboard', 'profile');
        }
    },
    selectStudent: (regNo) => {
        const placed = getData(STORAGE_KEYS.PLACED);
        const alreadyPlaced = placed.some(p => p.studentId === regNo && p.companyId === currentUser.id);
        if (!alreadyPlaced) {
            placed.push({
                studentId: regNo,
                companyId: currentUser.id,
                selectionDate: new Date().toLocaleDateString()
            });
            setData(STORAGE_KEYS.PLACED, placed);
            alert('Student Selected Successfully');
            Router.navigate('recruiter-dashboard', 'applied');
        }
    },
    rejectStudent: (regNo) => {
        const rejected = getData(STORAGE_KEYS.REJECTED);
        const alreadyRejected = rejected.some(r => r.studentId === regNo && r.companyId === currentUser.id);
        if (!alreadyRejected) {
            rejected.push({
                studentId: regNo,
                companyId: currentUser.id,
                rejectionDate: new Date().toLocaleDateString()
            });
            setData(STORAGE_KEYS.REJECTED, rejected);
            alert('Student Rejected Successfully');
            Router.navigate('recruiter-dashboard', 'applied');
        }
    },
    sendFeedback: (e, studentId) => {
        e.preventDefault();
        const profiles = getData(STORAGE_KEYS.PROFILES);
        const pIdx = profiles.findIndex(p => p.regNo === studentId);

        const feedbackData = {
            tech: document.getElementById('rf_tech').value,
            comm: document.getElementById('rf_comm').value,
            enth: document.getElementById('rf_enth').value,
            impress: document.getElementById('rf_impress').value,
            comments: document.getElementById('rf_comments').value,
            recruiterId: currentUser.id,
            companyName: currentUser.name
        };

        if (pIdx > -1) {
            if (!profiles[pIdx].recruiterFeedback) profiles[pIdx].recruiterFeedback = [];
            profiles[pIdx].recruiterFeedback.push(feedbackData);
            setData(STORAGE_KEYS.PROFILES, profiles);
        } else {
            // Create minimal profile if not exist
            profiles.push({
                regNo: studentId,
                recruiterFeedback: [feedbackData]
            });
            setData(STORAGE_KEYS.PROFILES, profiles);
        }
        alert('Feedback Sent Successfully');
        Router.navigate('recruiter-dashboard', 'feedback');
    },
    deleteApplication: (studentId) => {
        if (confirm(`Are you sure you want to remove the application of student ${studentId}?`)) {
            // 1. Remove from Applications
            let apps = getData(STORAGE_KEYS.APPLICATIONS);
            apps = apps.filter(a => !(a.studentId === studentId && a.companyId === currentUser.id));
            setData(STORAGE_KEYS.APPLICATIONS, apps);

            // 2. Remove from Placed (if exists for this company)
            let placed = getData(STORAGE_KEYS.PLACED);
            placed = placed.filter(p => !(p.studentId === studentId && p.companyId === currentUser.id));
            setData(STORAGE_KEYS.PLACED, placed);

            // 3. Remove from Rejected (if exists for this company)
            let rejected = getData(STORAGE_KEYS.REJECTED);
            rejected = rejected.filter(r => !(r.studentId === studentId && r.companyId === currentUser.id));
            setData(STORAGE_KEYS.REJECTED, rejected);

            alert('Application Removed Successfully');
            Router.navigate('recruiter-dashboard', 'applied');
        }
    }
};

// Start App
window.onload = () => {
    try {
        if (currentUser) {
            if (currentUser.role === 'admin') Router.navigate('admin-dashboard');
            else if (currentUser.role === 'student') Router.navigate('student-dashboard');
            else if (currentUser.role === 'recruiter') Router.navigate('recruiter-dashboard');
        } else {
            Router.navigate('home');
        }
    } catch (err) {
        console.error('Initial Load Error:', err);
    }
};