// Common elements
const jobsContainer=document.getElementById('jobs-container');
const savedList=document.getElementById('saved-list');
const appliedList=document.getElementById('applied-list');
const searchInput=document.getElementById('search');
const themeToggle=document.getElementById('theme-toggle');
const logoutBtn=document.getElementById('logout-btn');
const applyModal=document.getElementById('apply-modal');
const closeModal=document.getElementById('close-modal');
const jobTitle=document.getElementById('job-title');
const submitApp=document.getElementById('submit-application');
let currentJob=null;

// Dark mode toggle
if(themeToggle) themeToggle.addEventListener('click',()=>document.body.classList.toggle('dark-mode'));

// Logout
if(logoutBtn) logoutBtn.addEventListener('click',()=>{
  localStorage.removeItem('currentUser');
  window.location.href='login.html';
});

// Fetch jobs for index.html
if(jobsContainer){
  async function fetchJobs(){
    try{
      const res=await fetch('https://remotive.com/api/remote-jobs');
      const data=await res.json();
      displayJobs(data.jobs.slice(0,50));
    }catch(err){ console.error(err); }
  }

  function displayJobs(jobs){
    jobsContainer.innerHTML='';
    jobs.forEach(job=>{
      const card=document.createElement('div');
      card.className='job-card fade-in';
      card.innerHTML=`
        <h3>${job.title}</h3>
        <p>${job.company_name}</p>
        <button onclick="saveJob('${job.id}','${job.title}')">💾 Save</button>
        <button onclick="applyJob('${job.title}')">Apply</button>
        <button onclick="window.open('${job.url}','_blank')">Visit</button>
      `;
      jobsContainer.appendChild(card);
    });
  }

  fetchJobs();

  if(searchInput){
    searchInput.addEventListener('input',e=>{
      const filter=e.target.value.toLowerCase();
      document.querySelectorAll('.job-card').forEach(card=>{
        const title=card.querySelector('h3').textContent.toLowerCase();
        card.style.display=title.includes(filter)?'block':'none';
      });
    });
  }
}

// Save jobs
function saveJob(id,title){
  if(!title) return;
  let saved=JSON.parse(localStorage.getItem('savedJobs'))||[];
  if(!saved.find(j=>j.id===id)) saved.push({id,title});
  localStorage.setItem('savedJobs',JSON.stringify(saved));
  renderSavedJobs();
}

// Render saved jobs with remove button
function renderSavedJobs(){
  if(!savedList) return;
  const saved=JSON.parse(localStorage.getItem('savedJobs'))||[];
  savedList.innerHTML='';
  saved.forEach((j,index)=>{
    if(!j.title) return;
    const card=document.createElement('div');
    card.className='job-list-card fade-in';
    card.innerHTML=`<h3>${j.title}</h3><button onclick="removeSaved(${index})">Remove</button>`;
    savedList.appendChild(card);
  });
}

function removeSaved(index){
  let saved=JSON.parse(localStorage.getItem('savedJobs'))||[];
  saved.splice(index,1);
  localStorage.setItem('savedJobs',JSON.stringify(saved));
  renderSavedJobs();
}

// Apply jobs
function applyJob(title){
  currentJob=title;
  if(!applyModal) return;
  jobTitle.textContent=`Applying for: ${title}`;
  applyModal.style.display='flex';
}

if(submitApp){
  submitApp.addEventListener('click',()=>{
    const resume=document.getElementById('resume-upload').files[0];
    if(!resume) return alert('Please upload resume!');
    let applied=JSON.parse(localStorage.getItem('appliedJobs'))||[];
    applied.push({title:currentJob,date:new Date().toLocaleDateString()});
    localStorage.setItem('appliedJobs',JSON.stringify(applied));
    renderAppliedJobs();
    alert(`Applied to ${currentJob}`);
    applyModal.style.display='none';
    document.getElementById('resume-upload').value='';
  });
}

// Render applied jobs with remove button
function renderAppliedJobs(){
  if(!appliedList) return;
  const applied=JSON.parse(localStorage.getItem('appliedJobs'))||[];
  appliedList.innerHTML='';
  applied.forEach((j,index)=>{
    if(!j.title || !j.date) return;
    const card=document.createElement('div');
    card.className='job-list-card fade-in';
    card.innerHTML=`<h3>${j.title}</h3><p>Applied: ${j.date}</p><button onclick="removeApplied(${index})">Remove</button>`;
    appliedList.appendChild(card);
  });
}

function removeApplied(index){
  let applied=JSON.parse(localStorage.getItem('appliedJobs'))||[];
  applied.splice(index,1);
  localStorage.setItem('appliedJobs',JSON.stringify(applied));
  renderAppliedJobs();
}

// Modal close
if(closeModal) closeModal.addEventListener('click',()=>applyModal.style.display='none');

// Render lists on their pages
renderSavedJobs();
renderAppliedJobs();