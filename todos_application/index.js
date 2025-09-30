    const todoInput = document.getElementById('todoInput')
    const addBtn = document.getElementById('addBtn')
    const todosList = document.getElementById('todos')
    const countEl = document.getElementById('count')
    const clearAll = document.getElementById('clearCompleted')
    const themeSelect = document.getElementById('themeSelect')
    const accentColor = document.getElementById('accentColor')
    const STORAGE_KEY = 'todos-app-v1'
    const THEME_KEY = 'todos-theme-v1'
    let todos = loadTodos()
    accentColor.value = '#ff6b81'
    document.documentElement.style.setProperty('--accent', accentColor.value)
    function render(){
      todosList.innerHTML = ''
      if (todos.length === 0){
        const empty = document.createElement('div')
        empty.className = 'empty'
        empty.textContent = 'No todos yet — add your first task!'
        todosList.appendChild(empty)
      } else {
        todos.forEach((t, idx) => {
          const li = document.createElement('li')
          li.className = 'todo'
          li.dataset.id = t.id
          const input = document.createElement('input')
          input.className = 'itemText'
          input.type = 'text'
          input.value = t.text
          input.disabled = true
          input.setAttribute('aria-label', 'Todo item')
          const meta = document.createElement('div')
          meta.className = 'meta'

          const editBtn = document.createElement('button')
          editBtn.textContent = 'Edit'
          editBtn.title = 'Edit item'

          const delBtn = document.createElement('button')
          delBtn.textContent = 'Delete'
          delBtn.className = 'btn-danger'
          delBtn.title = 'Delete item'
          editBtn.addEventListener('click', () => toggleEdit(input, editBtn, idx))
          delBtn.addEventListener('click', () => { todos.splice(idx,1); saveAndRender() })
          input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              if (!input.disabled) {
                commitEdit(input, editBtn, idx)
              }
            } else if (e.key === 'Escape') {
              if (!input.disabled) {
                cancelEdit(input, t.text, editBtn)
              }
            }
          })
          input.addEventListener('blur', (e) => {
            
            setTimeout(() => {
              if (!input.disabled) {
                commitEdit(input, editBtn, idx)
              }
            }, 150)
          })

          meta.appendChild(editBtn)
          meta.appendChild(delBtn)

          li.appendChild(input)
          li.appendChild(meta)
          todosList.appendChild(li)
        })
      }

      countEl.textContent = todos.length + (todos.length === 1 ? ' item' : ' items')
    }
    function toggleEdit(input, btn, idx){
      if (btn.textContent === 'Edit'){
        input.disabled = false
        input.focus()
        input.selectionStart = input.selectionEnd = input.value.length
        btn.textContent = 'Update'
      } else {
        commitEdit(input, btn, idx)
      }
    }

    function commitEdit(input, btn, idx){
      const newVal = input.value.trim()
      if (newVal === ''){
        todos.splice(idx,1)
      } else {
        todos[idx].text = newVal
      }
      input.disabled = true
      btn.textContent = 'Edit'
      saveAndRender()
    }

    function cancelEdit(input, originalText, btn){
      input.value = originalText
      input.disabled = true
      btn.textContent = 'Edit'
    }

    function saveAndRender(){
      saveTodos()
      render()
    }
    function addTodo(){
      const text = todoInput.value.trim()
      if (!text) return
      todos.push({ id: Date.now().toString(), text })
      todoInput.value = ''
      saveAndRender()
      todoInput.focus()
    }

    addBtn.addEventListener('click', addTodo)
    todoInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo() })

    clearAll.addEventListener('click', () => {
      if (!confirm('Delete all todos?')) return
      todos = []
      saveAndRender()
    })
    function saveTodos(){
      try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)) }catch(e){console.warn('storage failed',e)}
    }
    function loadTodos(){
      try{
        const raw = localStorage.getItem(STORAGE_KEY)
        return raw ? JSON.parse(raw) : []
      }catch(e){return []}
    }
    function applyTheme(name){
      document.documentElement.setAttribute('data-theme', name)
      localStorage.setItem(THEME_KEY, name)
    }

    themeSelect.addEventListener('change', (e)=> applyTheme(e.target.value))

    accentColor.addEventListener('input', (e)=>{
      document.documentElement.style.setProperty('--accent', e.target.value)
    })
    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark'
    themeSelect.value = savedTheme
    applyTheme(savedTheme)
    render()
