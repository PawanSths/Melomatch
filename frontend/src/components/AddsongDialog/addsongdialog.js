
import React, { useState } from 'react';
import { Dialog, DialogContent, TextField, Button } from '@material-ui/core';

const AddSongDialog = ({ open, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const [artist,setArtist]=useState('');

  const handleSubmit = () => {

    if (!title || !link || !artist) {
        
        alert("Empty fields")
    }else{
    onSubmit({ title, link, artist });
    setTitle('');
    setLink('');
    setArtist('');
    onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogContent>
        <TextField
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Link"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Artist"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
          fullWidth
          margin="normal"
        />
        <Button variant="contained" color="primary" onClick={handleSubmit}>
          Add Song
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default AddSongDialog;
