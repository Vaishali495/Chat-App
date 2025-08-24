const socket = io(); //to connect the user

let currentReceiverId;
let currentReceiverSocketId;
const msgInput = document.getElementById("msg-input");
const sendBtn = document.getElementById("send-btn");
const allMessage = document.getElementById('all-message');
const profileIcon = document.querySelector('.profile-icon');
const profilePopup = document.getElementById('profilePopup');
const connectedUserList = document.querySelector('.user-list');
const chatArea = document.getElementById('chat-area');
const initChatArea = document.getElementById('init-chat-area');

sendBtn.addEventListener("click", (event) => {
  const message = msgInput.value;
  const senderId = findSenderId();
  const receiverId = currentReceiverId;
  const receiverSocketId = currentReceiverSocketId;
  console.log("receiverSocketId =",receiverSocketId);
  console.log("message send =", message);
  if (message.trim() !== "") {
    const msgSent = document.createElement('div');
    msgSent.classList.add('message','sent');
    msgSent.innerText = message;
    allMessage.appendChild(msgSent);
    socket.emit('sendMessage', { senderId, receiverId, receiverSocketId, content: message }); // sending message to the server
    msgInput.value = "";
  }
});

socket.on('receivedMsg',(msg) => {
  console.log("am in receivedMsg");
  const newMessage = msg.message;
  const msgReceived = document.createElement('div');
  msgReceived.classList.add('message','received');
  msgReceived.innerText = newMessage;
  allMessage.appendChild(msgReceived);
})

socket.on('connectedUsers',(users) => {
  connectedUserList.innerHTML = '';
  const username = findUserName();
  addConnectedUserToDom(users,username);
})

socket.on('chatHistory',(messages) => {
  allMessage.innerText = '';      //clear the current data
  const currentUserId = findSenderId();
  for(const msg of messages) {
    const msgDiv = document.createElement('div');
    if(msg.senderId === currentUserId){
      msgDiv.classList.add('message','sent');
    } else {
      msgDiv.classList.add('message','received');
    }

    msgDiv.innerText = msg.message;
    allMessage.appendChild(msgDiv);
  }
});

profileIcon.addEventListener('click',async function() {
  if (profilePopup.style.display === 'none' || profilePopup.style.display === '') {
    await fetch('/profile')
    .then((res) => {
      return res.json();
    }).then(data => {
      if(data.success){
        console.log("success");
        showProfileInfoToDom(data.user);
        profilePopup.style.display = 'block'; 
      }
    })
  } else {
    profilePopup.style.display = 'none'; 
  }
});

function addConnectedUserToDom(users,username){
  for(const user of users){
    if(user.username != username){
      const userList = document.createElement('li');
      userList.classList.add('user');

      const img = document.createElement('img');
      img.src = user.profilePicture;
      userList.append(img);

      const div = document.createElement('div');
      div.classList.add('user-info');

      const name = document.createElement('h3');
      name.textContent = user.username;
      div.append(name);

      const receiverId = document.createElement('input');
      receiverId.type = 'hidden';
      receiverId.id = 'receiverId';
      receiverId.value = user._id;
      div.append(receiverId);

      const socketId = document.createElement('input');
      socketId.type = 'hidden';
      socketId.id = 'socketId';
      socketId.value = user.socketId;
      div.append(socketId);

      const status = document.createElement('p');
      if(user.isOnline)
       status.textContent = 'online';
      else
       status.textContent = 'offline';
      div.append(status);
      userList.append(div);

      userList.addEventListener('click',(event) => {
        chatArea.classList.remove('hidden');
        initChatArea.classList.add('hidden');
        const areaName = document.getElementById('area-name');
        areaName.textContent = user.username + ' chat Area';
        const senderId = findSenderId();
        currentReceiverId = userList.querySelector('#receiverId').value;
        socket.emit('loadChatHistory', { senderId, currentReceiverId });
        currentReceiverSocketId = userList.querySelector('#socketId').value;
      })
      connectedUserList.append(userList);
    }
  }
}

const allUsersList = document.querySelectorAll('.user');
for(const list of allUsersList){
    list.addEventListener('click',(event) => {
    chatArea.classList.remove('hidden');
    initChatArea.classList.add('hidden');
    const areaName = document.getElementById('area-name');
    const receiverName = list.querySelector('.receiver-name').textContent;
    areaName.textContent = receiverName + ' chat Area'
    currentReceiverId = list.querySelector('#receiverIdFromAll').value;
    const senderId = findSenderId();
    socket.emit('loadChatHistory', { senderId, currentReceiverId });
  })
}

function showProfileInfoToDom(user){
  // console.log("user =",user);
  profilePopup.innerHTML = '';
  const profileDiv = document.createElement('div');

  const img = document.createElement('img');
  img.classList.add('profile-img');
  img.src = user.profilePicture;
  img.alt = user.username;
  profileDiv.appendChild(img);

  const username = document.createElement('h2');
  username.textContent = user.username;
  profileDiv.appendChild(username);

  const userEmail = document.createElement('p');
  userEmail.textContent = 'Email: '+user.email;
  profileDiv.appendChild(userEmail);

  const gender = document.createElement('p');
  gender.textContent = 'Gender: ' + user.gender;
  profileDiv.appendChild(gender);

  const button = document.createElement('button');
  button.classList.add('logout-button');
  button.setAttribute('id','logoutButton');
  button.innerHTML = 'Log Out';
  profileDiv.appendChild(button);

  button.addEventListener('click', () => {
    window.location.href = '/logout'; 
  });

  profilePopup.append(profileDiv);
}

function findUserName(){
  const heading = document.getElementById('heading');
  const headingText = heading.textContent;
  const username = headingText.replace('Welcome ', '').trim();
  return username;
}

function findSenderId(){
  const input = document.getElementById('senderId');
  const senderId = input.value;
  return senderId;
}