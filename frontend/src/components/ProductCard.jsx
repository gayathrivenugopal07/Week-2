import React,{useState} from 'react';
import styles from './ProductCard.module.css';
export default function ProductCard({product,onAdd}){
 const [quantity,setQuantity]=useState(1);
 return <article className={styles.card}><div className={`${styles.art} ${styles[product.theme]}`} aria-hidden="true"><span>{product.icon}</span><small>THE STUDY COLLECTION</small></div><div className={styles.body}><p className={styles.category}>{product.category}</p><h3>{product.name}</h3><p>{product.description}</p><strong>₹{product.price}</strong><div className={styles.actions}><label>Quantity<select aria-label={`Quantity for ${product.name}`} value={quantity} onChange={e=>setQuantity(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label><button onClick={()=>onAdd(product,quantity)}>Add to basket →</button></div></div></article>;
}
