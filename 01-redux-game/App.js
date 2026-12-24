import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { configureStore, createSlice } from '@reduxjs/toolkit';
const animals = ['🦊','🐻','🐸','🦉','🐼'];
const fresh = () => ({ score:0, misses:0, cell: -1, animal:0, active:false, round:0, time:30, high:0 });
const game = createSlice({
 name:'game', initialState:fresh(),
 reducers:{
  start:(s,a)=>({...fresh(),high:s.high,active:true,cell:a.payload.cell,animal:a.payload.animal}),
  tick:(s,a)=>{
   if(!s.active)return;
   s.time--;
   if(s.time<=0){s.active=false;s.high=Math.max(s.high,s.score);return;}
   if(s.time%2===0){
    if(s.cell>=0 && s.animal!==4)s.misses++;
    if(s.misses>=4){s.active=false;s.high=Math.max(s.high,s.score);return;}
    s.cell=a.payload.cell;s.animal=a.payload.animal;s.round++;
   }
  },
  tap:(s,a)=>{
   if(!s.active)return;
   if(s.cell===a.payload && s.animal!==4){s.score++;s.high=Math.max(s.high,s.score);s.cell=-1;}
   else{s.misses++;if(s.misses>=4){s.active=false;s.high=Math.max(s.high,s.score);}}
  }
 }
});
const store=configureStore({reducer:{game:game.reducer}});
const next=()=>({cell:Math.floor(Math.random()*9),animal:Math.floor(Math.random()*5)});
function Screen(){
 const state=useSelector(s=>s.game),dispatch=useDispatch();const {width}=useWindowDimensions();
 const cell=Math.min(106,(width-64)/3);
 useEffect(()=>{if(!state.active)return;const id=setInterval(()=>dispatch(game.actions.tick(next())),1000);return()=>clearInterval(id)},[state.active,dispatch]);
 return <View style={styles.page}><View style={styles.panel}>
  <Text style={styles.eyebrow}>EXPO + REDUX</Text><Text style={styles.title}>Panda Guard</Text>
  <Text style={styles.desc}>Лови животных, но не трогай панду! 4 ошибки заканчивают игру.</Text>
  <View style={styles.stats}>{[['Счёт',state.score],['Ошибки',state.misses+'/4'],['Время',state.time+' с']].map(([label,val])=><View key={label} style={styles.stat}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{val}</Text></View>)}</View>
  <View style={{flexDirection:'row',flexWrap:'wrap',width:cell*3,alignSelf:'center'}}>{Array.from({length:9},(_,i)=><Pressable accessibilityLabel={'Клетка '+(i+1)+(state.active&&state.cell===i?(state.animal===4?' панда':' животное'):' пустая')} key={i} onPress={()=>dispatch(game.actions.tap(i))} style={[styles.cell,{width:cell-8,height:cell-8,margin:4},state.active&&state.cell===i&&styles.live]}><Text style={{fontSize:42}}>{state.active&&state.cell===i?animals[state.animal]:'·'}</Text></Pressable>)}</View>
  <Text style={styles.status}>{state.active?'Раунд '+(state.round+1):'Рекорд: '+state.high}</Text>
  <Pressable onPress={()=>dispatch(game.actions.start(next()))} style={styles.button}><Text style={styles.buttonText}>{state.active?'Начать заново':state.misses>=4||state.time===0?'Играть ещё':'Начать игру'}</Text></Pressable>
 </View></View>;
}
export default function App(){return <Provider store={store}><Screen/></Provider>}
const styles=StyleSheet.create({page:{flex:1,minHeight:'100%',backgroundColor:'#101d28',justifyContent:'center',alignItems:'center',padding:20},panel:{width:'100%',maxWidth:420,padding:16},eyebrow:{color:'#95c8a9',fontSize:12,letterSpacing:3,fontWeight:'700'},title:{color:'#e7f4e3',fontSize:36,fontWeight:'800',marginTop:8},desc:{color:'#a7bac5',lineHeight:22,marginVertical:12},stats:{flexDirection:'row',gap:8,marginVertical:14},stat:{flex:1,backgroundColor:'#213345',borderRadius:14,padding:12},label:{color:'#a7bac5'},value:{color:'#fff',fontWeight:'700',fontSize:22,marginTop:3},cell:{backgroundColor:'#203541',borderWidth:1,borderColor:'#385664',borderRadius:16,alignItems:'center',justifyContent:'center'},live:{backgroundColor:'#46715b',borderColor:'#b9e8af'},status:{color:'#c1d9cb',textAlign:'center',marginVertical:18,fontSize:16},button:{backgroundColor:'#b9e8af',borderRadius:14,padding:15,alignItems:'center'},buttonText:{color:'#172b20',fontWeight:'800',fontSize:18}});
