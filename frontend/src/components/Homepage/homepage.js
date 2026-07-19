import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar/sidebar';
import './homepage.css';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const Homepage = () => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [comment, setComment] = useState('');
  const [expandedComments, setExpandedComments] = useState([]);
  const [followedUsers, setFollowedUsers] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAllPosts, setShowAllPosts] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
          const decodedToken = jwtDecode(storedToken);
          setCurrentUser(decodedToken);

          const userResponse = await axios.get('http://localhost:4000/api/user', {
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          });

          setIsAdmin(userResponse.data.isAdmin);
        }
      } catch (error) {
        console.error('Error decoding token:', error);
      }
    };

    const fetchAllPosts = async () => {
      try {
        const response = await axios.get('http://localhost:4000/posts');
        setPosts(response.data.reverse());
      } catch (error) {
        console.error('Error fetching posts:', error);
      }
    };

    const fetchFollowedUsers = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const response = await axios.get('http://localhost:4000/users/followed', {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        });
        setFollowedUsers(response.data);
      } catch (error) {
        console.error('Error fetching followed users:', error);
      }
    };

    const fetchData = async () => {
      await Promise.all([fetchCurrentUser(), fetchAllPosts(), fetchFollowedUsers()]);
    };

    const intervalId = setInterval(() => {
      fetchData();
    }, 2000);

    fetchData();

    return () => clearInterval(intervalId);
  }, []);

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    try {
      const storedToken = localStorage.getItem('token');
      if (!storedToken || !currentUser || !currentUser.userId) {
        console.error('No current user.');
        return;
      }

      if (!newPost.trim()) {
        console.error('Post is empty');
        return;
      }

      const response = await axios.post('http://localhost:4000/posts', {
        user: currentUser.userId,
        content: newPost,
      });
      setPosts([response.data, ...posts]);
      setNewPost('');
    } catch (error) {
      console.error('Error adding post:', error);
    }
  };

  const handleLike = async (postId) => {
    try {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        console.error('Token not found.');
        return;
      }

      const response = await axios.post(
        `http://localhost:4000/posts/${postId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        }
      );

      const updatedPosts = posts.map((post) =>
        post._id === postId ? { ...post, likes: response.data.likes } : post
      );

      setPosts(updatedPosts);
    } catch (error) {
      console.error('Error liking post:', error.response);
    }
  };

  const hasUserLikedPost = (post) => {
    if (!currentUser || !currentUser.userId || !post.likes) {
      return false;
    }
    return Array.isArray(post.likes) && post.likes.includes(currentUser.userId);
  };

  const toggleComments = (postId) => {
    setExpandedComments((prevExpanded) =>
      prevExpanded.includes(postId)
        ? prevExpanded.filter((id) => id !== postId)
        : [...prevExpanded, postId]
    );
  };
  

  const handleCommentSubmit = async (e, postId) => {
    e.preventDefault();
    try {
      const storedToken = localStorage.getItem('token');
      if (!storedToken || !currentUser || !currentUser.userId) {
        console.error('No current user.');
        return;
      }
      if (!comment.trim()) {
        console.error('Comment is empty');
        return;
      }

      const response = await axios.post(`http://localhost:4000/posts/${postId}/comments`, {
        user: currentUser.userId,
        content: comment,
      },
      {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });
      
      const updatedPosts = posts.map((post) =>
        post._id === postId ? response.data : post
      );
      setPosts(updatedPosts);
      setComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };


  const handleFollow = async (userIdToFollow) => {
    try {
      const storedToken = localStorage.getItem('token');
      if (!storedToken || !currentUser || !currentUser.userId) {
        console.error('No current user ID available.');
        return;
      }

      const isFollowing = followedUsers.some((user) => user._id === userIdToFollow);

      if (isFollowing) {
        await axios.delete(`http://localhost:4000/users/${userIdToFollow}/unfollow`, {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        });
        setFollowedUsers((prevFollowedUsers) =>
          prevFollowedUsers.filter((user) => user._id !== userIdToFollow)
        );
      } else {
        await axios.post(`http://localhost:4000/users/${userIdToFollow}/follow`, null, {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        });
        setFollowedUsers((prevFollowedUsers) => [
          ...prevFollowedUsers,
          { _id: userIdToFollow },
        ]);
      }
    } catch (error) {
      console.error('Error following/unfollowing user:', error.response);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      const storedToken = localStorage.getItem('token');
      const response = await axios.delete(`http://localhost:4000/posts/${postId}`, {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });

      if (response.status === 200) {
        const updatedPosts = posts.filter((post) => post._id !== postId);
        setPosts(updatedPosts);
      } else {
        console.error('Failed to delete post:', response.statusText);
        alert('Failed to delete post');
      }
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const linkifyContent = (content) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;

    const replacedContent = content.replace(urlRegex, (url) => {
      if (url.includes('https://open.spotify.com/track/')) {
        const trackId = url.split('/').pop();
        const embedUrl = `https://open.spotify.com/embed/track/${trackId}`;
        return `<iframe src="${embedUrl}" width="300" height="80" frameborder="0" allowtransparency="true" allow="encrypted-media"></iframe>`;
      }
      return `<a href="${url}" target="_blank">${url}</a>`;
    });

    return replacedContent;
  };

  const toggleShowAllPosts = () => {
    setShowAllPosts((prev) => !prev);
  };

  return (
    <div className="home-container">
      <Sidebar />

      <div className='followeduser-container'>

        <h2>Followed Users</h2>
        <ul>
          {followedUsers.map((user) => {
            if (!user || !user._id) {
              return null;
            }
            return (
              <li key={user._id} typeof='1'>{user.name}</li>
            );
          })}
        </ul>
      </div>

      <form onSubmit={handlePostSubmit}>
        <textarea
          className="post-textarea"
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder="Write your post here..."
          rows={4}
          cols={50}
        />

        <button className="post-button" type="submit">
          Post
        </button>
        <button className="show-posts-button" onClick={toggleShowAllPosts}>
          {showAllPosts ? 'Show Followed Users Posts' : 'Show All Posts'}
        </button>
      </form>

      <div className="posts-container">
        {posts.map((post) => {
          if (!post || !post._id) {
            return null;
          }

          if (showAllPosts || followedUsers.some((user) => user._id === post.user._id)) {
            return (
              <div className="post" key={post._id}>
                <p className="post-user">User: {post.user ? post.user.name : 'Unknown'}</p>
                <p className='like' onClick={() => handleLike(post._id)}>
                  {hasUserLikedPost(post) ? 'Upvoted' : 'Upvote'} {post.likes.length}
                </p>


                {currentUser && currentUser.userId !== post.user._id && (
                  <div>

                    {followedUsers.some((user) => user._id === post.user._id) ? (
                      <p className="Followbtn" onClick={() => handleFollow(post.user._id)}>
                        Unfollow
                      </p>
                    ) : (
                      <p className="Followbtn" onClick={() => handleFollow(post.user._id)}>
                        Follow
                      </p>
                    )}
                  </div>
                )}

                <p 
                  className="post-content"
                  dangerouslySetInnerHTML={{ __html: linkifyContent(post.content) }}
                />
                <button onClick={() => toggleComments(post._id)} className='lbl_comments'>


                  {expandedComments.includes(post._id) ? 'Hide Reviews' : 'Show Reviews'}
                </button>

                {isAdmin && (
                  <button className="delete-button" onClick={() => handleDeletePost(post._id)}>
                    Delete
                  </button>
                )}


                {expandedComments.includes(post._id) && (
                  <div className="comment-section">
                    <form onSubmit={(e) => handleCommentSubmit(e, post._id)}>
                      <input
                        type="text"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Write your comment here..."
                      />
                      <button type="submit" className='lbl_addcomment'>Add Review</button>
                    </form>
                    


                    {post.comments && post.comments.length > 0 && (
                      <div>
                        {post.comments.map((comment) => {
                          if (!comment || !comment._id) {
                            return null;
                          }
                          return (
                            <div key={comment._id} className='comment-view'>
                              <p>User: {comment.user ? comment.user.name : 'Unknown'}</p>
                              <p>{comment.content}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          }

          return null;
        })}

      </div>
    </div>
  );
};


export default Homepage;
