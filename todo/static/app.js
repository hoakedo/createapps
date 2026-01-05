// TODOリストアプリケーション
let todos = [];
let currentFilter = 'all';

// ページ読み込み時にTODOリストを取得
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    
    // Enterキーで追加できるようにする
    document.getElementById('todo-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
});

// TODOリストを取得
async function loadTodos() {
    try {
        const response = await fetch('/api/todos');
        todos = await response.json();
        renderTodos();
        updateStats();
    } catch (error) {
        console.error('TODOの取得に失敗しました:', error);
    }
}

// 新しいTODOを追加
async function addTodo() {
    const input = document.getElementById('todo-input');
    const text = input.value.trim();
    
    if (text === '') {
        alert('タスクを入力してください');
        return;
    }
    
    try {
        const response = await fetch('/api/todos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: text })
        });
        
        const newTodo = await response.json();
        todos.push(newTodo);
        input.value = '';
        renderTodos();
        updateStats();
    } catch (error) {
        console.error('TODOの追加に失敗しました:', error);
        alert('TODOの追加に失敗しました');
    }
}

// TODOの完了状態を切り替え
async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    try {
        const response = await fetch(`/api/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ completed: !todo.completed })
        });
        
        const updatedTodo = await response.json();
        const index = todos.findIndex(t => t.id === id);
        todos[index] = updatedTodo;
        renderTodos();
        updateStats();
    } catch (error) {
        console.error('TODOの更新に失敗しました:', error);
    }
}

// TODOを削除
async function deleteTodo(id) {
    if (!confirm('このタスクを削除しますか？')) return;
    
    try {
        await fetch(`/api/todos/${id}`, {
            method: 'DELETE'
        });
        
        todos = todos.filter(t => t.id !== id);
        renderTodos();
        updateStats();
    } catch (error) {
        console.error('TODOの削除に失敗しました:', error);
    }
}

// TODOをフィルタリング
function filterTodos(filter) {
    currentFilter = filter;
    
    // フィルターボタンのスタイルを更新
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`filter-${filter}`).classList.add('active');
    
    renderTodos();
}

// TODOリストを描画
function renderTodos() {
    const container = document.getElementById('todos-container');
    
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    }
    
    if (filteredTodos.length === 0) {
        container.innerHTML = '<div class="empty-message">タスクがありません</div>';
        return;
    }
    
    container.innerHTML = filteredTodos.map(todo => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}">
            <input type="checkbox" 
                   ${todo.completed ? 'checked' : ''} 
                   onchange="toggleTodo(${todo.id})"
                   class="todo-checkbox">
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <span class="todo-date">${todo.created_at}</span>
            <button onclick="deleteTodo(${todo.id})" class="delete-btn">削除</button>
        </div>
    `).join('');
}

// 統計情報を更新
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const active = total - completed;
    
    document.getElementById('total-count').textContent = `合計: ${total}`;
    document.getElementById('active-count').textContent = `未完了: ${active}`;
    document.getElementById('completed-count').textContent = `完了: ${completed}`;
}

// HTMLエスケープ
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
