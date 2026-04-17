import React, { useState, useEffect } from 'react';
import '../assets/style/style.css';

const Comments = ({ postId }) => {
    const [comments, setComments] = useState([]);
    const [userComment, setUserComment] = useState("");
    const [userName, setUserName] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Ссылка должна точно совпадать с названием ресурса в панели Mokky
    const API_URL = "https://bf2876d63b29b61b.mokky.dev/komentari";

    useEffect(() => {
        // Загружаем комментарии и сортируем их (новые сверху: _sort=-id)
        fetch(`${API_URL}?postId=${postId}&_sort=-id`)
            .then(res => {
                if (!res.ok) throw new Error("Ресурс табылмады");
                return res.json();
            })
            .then(data => {
                setComments(Array.isArray(data) ? data : []);
            })
            .catch(err => {
                console.error("Жүктеу қатесі:", err);
                setComments([]);
            });
    }, [postId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!userComment.trim() || !userName.trim()) {
            return alert("Атыңызды және пікіріңізді жазыңыз!");
        }

        setIsSubmitting(true);

        const newComment = {
            postId: Number(postId), // Числовой формат обязателен для фильтрации
            name: userName,
            text: userComment,
            date: new Date().toLocaleString()
        };

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 
                    'Accept': 'application/json',
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify(newComment)
            });
            
            if (res.ok) {
                const data = await res.json();
                // Добавляем в список сразу в начало
                setComments(prev => [data, ...prev]);
                setUserComment("");
                setUserName("");
            } else {
                alert("Сервер қатесі! Mokky-де 'komentari' ресурсы жасалғанын тексеріңіз.");
            }
        } catch (err) {
            console.error("Жіберу қатесі:", err);
            alert("Байланыс қатесі орын алды.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="comments-container">
            <h3 className="comments-header">Пікірлер ({comments.length})</h3>

            <form onSubmit={handleSubmit} className="comments-form">
                <input
                    className="comments-input"
                    type="text"
                    placeholder="Атыңыз"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    disabled={isSubmitting}
                />
                <textarea
                    className="comments-textarea"
                    placeholder="Пікіріңізді жазыңыз..."
                    value={userComment}
                    onChange={(e) => setUserComment(e.target.value)}
                    disabled={isSubmitting}
                />
                <button 
                    type="submit" 
                    className="comments-button" 
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Жіберілуде..." : "Жіберу"}
                </button>
            </form>

            <div className="comments-list">
                {comments.length > 0 ? (
                    comments.map(c => (
                        <div key={c.id} className="comment-card">
                            <div className="comment-info">
                                <strong className="comment-user">{c.name}</strong>
                                <span className="comment-time">{c.date}</span>
                            </div>
                            <p className="comment-content">{c.text}</p>
                        </div>
                    ))
                ) : (
                    <p className="no-comments">Әзірге пікірлер жоқ.</p>
                )}
            </div>
        </div>
    );
};

export default Comments;