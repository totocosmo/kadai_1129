// メダル数だけはまとめて保存
let medals = Number(localStorage.getItem("medals")) || 0;
$("#medal-count").text("🏅 " + medals);

// Datepickerを適用
$(function() {
  $("#start").datepicker({ dateFormat: "yy-mm-dd" });
  $("#due").datepicker({ dateFormat: "yy-mm-dd" });
});

// タスク描画
function renderTasks() {
  $("#list").empty();
  // localStorage の全キーを走査
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith("task_")) {
      const task = JSON.parse(localStorage.getItem(key));
      const stars = "⭐".repeat(task.priority);
      const checked = task.done ? "checked" : "";
      const html = `
        <li>
          <input type="checkbox" class="done" data-key="${key}" ${checked}>
          <span class="${task.done ? 'completed' : ''}">${task.title} - ${task.text}</span><br>
          <small>開始日: ${task.start} / 期日: ${task.due}</small><br>
          <span class="priority">${stars}</span>
          <span class="delete-btn" data-key="${key}">🗑</span>
        </li>
      `;
      $("#list").append(html);
    }
  }
  console.log("タスク描画完了");
}

// 初期表示
renderTasks();

// セーブ
$("#save").on("click", function () {
  const title = $("#title").val();
  const text = $("#text").val();
  const start = $("#start").val();
  const due = $("#due").val();
  const priority = $("#priority").val();

  // エラーメッセージをクリア
  $("#error-message").text("");

  // 必須チェック
  if (title === "" || start === "" || due === "") {
    let msg = "⚠ 以下の項目を入力してください: ";
    const missing = [];
    if (title === "") missing.push("タイトル");
    if (start === "") missing.push("開始日");
    if (due === "") missing.push("期日");
    msg += missing.join("・");
    $("#error-message").text(msg);
    return; // 保存処理を中断
  }

  // ここから先は必須項目が全部入力されている場合だけ実行
  const newTask = { title, text, start, due, priority: Number(priority), done: false };
  const id = Date.now(); // タイムスタンプで一意化
  const key = `task_${due}_${priority}_${id}`;
  localStorage.setItem(key, JSON.stringify(newTask));
  console.log("タスク追加:", key, newTask);

  renderTasks();

  // 入力欄クリア
  $("#title").val(""); $("#text").val(""); $("#start").val(""); $("#due").val("");
});


// 全削除
$("#clear").on("click", function () {
  // task_ で始まるキーだけ削除
  const keysToDelete = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith("task_")) {
      keysToDelete.push(key);
    }
  }
  keysToDelete.forEach(k => localStorage.removeItem(k));
  console.log("全削除実行: タスクキー削除");
  renderTasks();
});

// 個別削除
$(document).on("click", ".delete-btn", function () {
  const key = $(this).data("key");
  localStorage.removeItem(key);
  console.log("削除対象タスク:", key);
  renderTasks();
});

// 完了チェック
$(document).on("change", ".done", function () {
  const key = $(this).data("key");
  const task = JSON.parse(localStorage.getItem(key));
  task.done = this.checked;

  if (this.checked) {
    document.getElementById("complete-sound").play();
    console.log("タスク完了音を再生:", task.title);

    const today = new Date();
    const due = new Date(task.due);

    if (today <= due) {
      alert("Good！期日前に完了しました！");
      medals++;
      localStorage.setItem("medals", medals);
      $("#medal-count").text("🏅 " + medals);
      console.log("メダル獲得！現在のメダル数:", medals);
    } else {
      console.log("完了したけど期日を過ぎています:", task.title);
    }
  }

  localStorage.setItem(key, JSON.stringify(task));
  renderTasks();
});

// 並び替え（localStorageは順序を持たないので、描画時に並べ替え）
function getAllTasks() {
  const tasks = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith("task_")) {
      tasks.push({ key, ...JSON.parse(localStorage.getItem(key)) });
    }
  }
  return tasks;
}

$("#sort-priority").on("click", function () {
  const tasks = getAllTasks().sort((a, b) => b.priority - a.priority);
  $("#list").empty();
  tasks.forEach(task => {
    const stars = "⭐".repeat(task.priority);
    const checked = task.done ? "checked" : "";
    const html = `
      <li>
        <input type="checkbox" class="done" data-key="${task.key}" ${checked}>
        <span class="${task.done ? 'completed' : ''}">${task.title} - ${task.text}</span><br>
        <small>開始日: ${task.start} / 期日: ${task.due}</small><br>
        <span class="priority">${stars}</span>
        <span class="delete-btn" data-key="${task.key}">🗑</span>
      </li>
    `;
    $("#list").append(html);
  });
  console.log("優先度順に並び替え");
});

// 開始日順・期日順も同様に getAllTasks() を使って並べ替え可能
