import { youtube } from '../youtube'
import React from 'react'
import "./Recommended.css"
import { useState,useEffect,useTransition } from 'react'
import { Link,useNavigate } from 'react-router-dom'
import { Loader } from './Loader'
import { Videocard } from './Videocard'

export const Recommended = ({category}) => {
  const [apiData,setApiData]=useState(null)
  const [pending, startTransition] = useTransition();
  const navigate = useNavigate()
  
useEffect(() => {
  startTransition(async () => {
    try {
      const response = await youtube("related", category);
      if (!response.ok) {
        navigate("/error")
      }
      const data = await response.json();
      setApiData(data.items);
    } catch (error) {
      console.log(error.message);
      navigate("/error")
    }
  });
}, [category]);

if (pending || !apiData) {
  return <Loader />;
}

  
  return (
    <div className="recommended">
      {apiData.map((item,index)=>
        <Link to={`/video/${item.snippet.categoryId}/${item.id}`} key={index} className="side-video-list flex">
          <Videocard thumbnail={item.snippet.thumbnails.medium.url} title={item.snippet.title} channel={item.snippet.channelTitle} views={item.statistics.viewCount}/>

        </Link>
      
      
      )} 
      
    </div>  
  )
}
