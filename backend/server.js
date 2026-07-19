const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { authenticateToken } = require('./routes/auth');
const User = require('./models/User');
const bcrypt = require('bcrypt');
const app = express();
const jwt = require('jsonwebtoken');

const Songs = require('./models/Songs');
const Post = require('./models/Post');


app.use(cors());
app.use(express.json());

//mongodb+srv://sananda:123@mellomatch.7xyboly.mongodb.net/?retryWrites=true&w=majority
//mongodb://localhost:27017/mellomatch
mongoose.connect('mongodb+srv://sananda:123@mellomatch.7xyboly.mongodb.net/?retryWrites=true&w=majority', {         //yeta connection string hala
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});





app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ message: 'User already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });
    await newUser.save();
    res.json({ message: 'User registered successfully' });
  } catch (error) {
    res.json({ message: error.message });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: 'User not found' });
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user._id }, 'your_secret_key', { expiresIn: '1h' });
    res.json({ token });
  } catch (error) {
    console.error('Login error:', error);
    res.json({ message: 'Internal Server Error' });
  }
});

// app.get('/api/user', authenticateToken, async (req, res) => {
//   try {
//     const users = await User.find();
//     res.json(users);
    
//   } catch (error) {
//     res.json({ message: error.message });
//   }
// });
app.get('/api/user', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ isAdmin: user.isAdmin });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});



app.post('/posts', async (req, res) => {
  const { user, content } = req.body;
  try {
    const newPost = new Post({ user, content });
    await newPost.save();
    res.json(newPost);
  } catch (error) {
    res.json({ message: error.message });
  }
});

app.get('/posts', async (req, res) => {
  try {
    const posts = await Post.find().populate({
      path: 'comments.user', 
      model: 'User',
      select: 'name', 
    }).populate('user'); 
    res.json(posts);
  } catch (error) {
    res.json({ message: error.message });
  }
});

app.get('/user/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.json({ message: 'User profile not found' });
    }

    // Fetch user post
    const userPosts = await Post.find({ user: req.user.userId }).populate({
      path: 'comments.user',
      model: 'User',
      select: 'name',
    });

    res.json({
      username: user.name,
      email: user.email,
      posts: userPosts, // show post
    });
  } catch (error) {
    res.json({ message: error.message });
  }
});




app.post('/posts/:postId/like', authenticateToken, async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user.userId;

    const post = await Post.findById(postId);
    if (!post) {
      return res.json({ message: 'Post not found' });
    }

    // Check if the user has already liked the post
    const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) {
      // Remove the user's like from the post
      post.likes = post.likes.filter((like) => like.toString() !== userId);
    } else {
      // Add the user's like to the post
      post.likes.push(userId);
    }

    await post.save();

    res.json({ message: 'Post like updated successfully', likes: post.likes.length });
  } catch (error) {
    console.error('Like action error:', error);
    res.json({ message: 'Failed to update post like' });
  }
});

// Fetch total likes for a user
app.get('/user/:userId/total-likes', async (req, res) => {
  try {
    const userId = req.params.userId;

    // Find all posts by the user
    const userPosts = await Post.find({ user: userId });

    // Calculate the total likes for the user's posts
    const totalLikes = userPosts.reduce((acc, post) => acc + post.likes.length, 0);

    res.json({ totalLikes });
  } catch (error) {
    res.json({ message: error.message });
  }
});

app.post('/posts/:postId/comments', authenticateToken, async (req, res) => {
  const { content } = req.body;
  const postId = req.params.postId;
  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.json({ message: 'Post not found' });
    }
    
    
    const newComment = {
      user: req.user.userId, 
      content: content,
    };

    post.comments.push(newComment);
    await post.save();

    res.json(post); // Return the updated post with comments
  } catch (error) {
    console.error('Error adding comment:', error);
    res.json({ message: 'Failed to add comment' });
  }
});




app.get('/users/followed', authenticateToken, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.userId).populate('followedUsers', 'name'); // Populate followed users with their names
    if (!currentUser) {
      return res.json({ message: 'Current user not found' });
    }

    res.json(currentUser.followedUsers);
  } catch (error) {
    console.error('Error fetching followed users:', error);
    res.json({ message: 'Failed to fetch followed users' });
  }
});





app.post('/users/:userId/follow', authenticateToken, async (req, res) => {
  try {
    const userIdToFollow = req.params.userId;
    const currentUser = await User.findById(req.user.userId); // Retrieve the current user

    if (!currentUser) {
      return res.json({ message: 'Current user not found' });
    }

    // Check if the user is already following the target user
    if (currentUser.followedUsers.includes(userIdToFollow)) {
      return res.json({ message: 'User already followed' });
    }

    
    currentUser.followedUsers.push(userIdToFollow);
    await currentUser.save();

    res.json({ message: 'User followed successfully' });
  } catch (error) {
    console.error('Error following user:', error);
    res.json({ message: 'Failed to follow user' });
  }
});

app.delete('/users/:userId/unfollow', authenticateToken, async (req, res) => {
  try {
    const userIdToUnfollow = req.params.userId;
    const currentUser = await User.findById(req.user.userId); // Retrieve the current user

    if (!currentUser) {
      return res.json({ message: 'Current user not found' });
    }

    // Remove the target user ID from the current user's followedUsers array
    currentUser.followedUsers = currentUser.followedUsers.filter(
      (id) => id.toString() !== userIdToUnfollow
    );
    await currentUser.save();

    res.json({ message: 'User unfollowed successfully' });
  } catch (error) {
    console.error('Error unfollowing user:', error);
    res.json({ message: 'Failed to unfollow user' });
  }
});


app.post('/add-song', authenticateToken, async (req, res) => {
  try {
    const { title, link ,artist} = req.body;
    
    const newSongs = new Songs({ title, link ,artist});
   
    await newSongs.save();
    res.status(201).json({ message: 'Song added successfully', song: newSongs });
  } catch (error) {
    console.error('Error adding song:', error);
    res.status(500).json({ message: 'Failed to add song' });
  }
});

app.get('/songs', async (req, res) => {
  try {
    const songs = await Songs.find({}, 'title link artist'); // Fetch only title and link fields
    res.json(songs);
  } catch (error) {
    console.error('Error fetching songs:', error);
    res.status(500).json({ message: 'Failed to fetch songs' });
  }
});


app.delete('/songs/:id', authenticateToken, async (req, res) => {
  try {
    const songId = req.params.id;

    
    const song = await Songs.findById(songId);
    if (!song) {
      return res.json({ message: 'Song not found' });
    }

    
    const userId = req.user.userId; //check if admin
    const user = await User.findById(userId);
    if (!user || !user.isAdmin) {
      return res.json({ message: 'Only admins can delete songs' });
    }

    
    await song.deleteOne();

    res.json({ message: 'Song deleted' });
  } catch (error) {
    console.error('Error deleting song:', error);
    res.json({ message: 'Internal Server Error' });
  }
});

app.delete('/posts/:postId', authenticateToken, async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ message: 'Forbidden: Only admin users can delete posts' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await Post.findByIdAndDelete(postId);
    return res.json({ message: 'Post deleted successfully' });

  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});








const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
