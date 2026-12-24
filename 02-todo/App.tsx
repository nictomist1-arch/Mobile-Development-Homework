import React, {useEffect,useRef,useState} from 'react';
import {Animated, Easing, Keyboard, Platform, Pressable, ScrollView, StatusBar as RNStatusBar, StyleSheet, Text, TextInput, View, Alert, useWindowDimensions} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {LinearGradient} from 'expo-linear-gradient';
import Svg,{Circle,Defs,LinearGradient as SvgGradient,Stop,Path,RadialGradient} from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {add, toggle, remove, decode, encode, seed, Task, Filter, filtered} from './store';

const KEY='clarity.tasks.v1';
const WHITE='#edf1ff', MUTED='#a4b2d0', BLUE='#93b1ff', GREEN='#80dbc6';
function Background(){
 const {width:w,height:h}=useWindowDimensions();
 return <View pointerEvents="none" style={StyleSheet.absoluteFill}><LinearGradient colors={['#21365d','#282246','#111b30']} locations={[0,.42,1]} style={StyleSheet.absoluteFill}/>
 
 
 <Svg width={w} height={h} style={StyleSheet.absoluteFill} viewBox={`0 0 ${w} ${h}`}>
 <Defs><RadialGradient id="glowA"><Stop offset="0%" stopColor="#527ac8" stopOpacity="0.36"/><Stop offset="100%" stopColor="#527ac8" stopOpacity="0"/></RadialGradient><RadialGradient id="glowB"><Stop offset="0%" stopColor="#3b93a5" stopOpacity="0.28"/><Stop offset="100%" stopColor="#3b93a5" stopOpacity="0"/></RadialGradient></Defs><Circle cx={w*.06} cy={h*.06} r={w*.88} fill="url(#glowA)"/><Circle cx={w*.94} cy={h*.9} r={w*1.1} fill="url(#glowB)"/>{[0,1,2,3,4,5,6].map(i=><Path key={i} d={`M ${w+80+i*20} ${h*.06+i*18} C ${-w*.56-i*16} ${h*.11+i*17}, ${-w*.35-i*16} ${h*.89+i*14}, ${w+100+i*16} ${h*.9+i*15}`} stroke="#8297d5" strokeOpacity=".12" strokeWidth="1" fill="none"/>)}</Svg></View>;
}
function Glass({children,style}:{children:React.ReactNode,style?:any}){
 return <View style={[s.glass,style]}><LinearGradient colors={['rgba(96,126,185,.29)','rgba(55,73,112,.15)']} start={{x:0,y:0}} end={{x:1,y:1}} style={[StyleSheet.absoluteFill,{borderRadius:22}]}/>{children}</View>;
}
function Ring({value}:{value:number}){
 const anim=useRef(new Animated.Value(value)).current,[draw,setDraw]=useState(value);
 useEffect(()=>{const id=anim.addListener(v=>setDraw(v.value));return()=>anim.removeListener(id);},[anim]);
 useEffect(()=>{const a=Animated.timing(anim,{toValue:value,duration:450,easing:Easing.out(Easing.cubic),useNativeDriver:false});a.start();return()=>a.stop();},[value,anim]);
 const len=2*Math.PI*39;
 return <View style={s.ring}><Svg width={104} height={104} viewBox="0 0 104 104"><Defs><SvgGradient id="arc" x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0%" stopColor="#b5d8ff"/><Stop offset="62%" stopColor="#819bff"/><Stop offset="100%" stopColor={GREEN}/></SvgGradient></Defs><Circle cx="52" cy="52" r="39" stroke="#546991" strokeOpacity=".55" strokeWidth="8" fill="none"/>{draw>0&&<Circle cx="52" cy="52" r="39" stroke="url(#arc)" strokeWidth="8" strokeLinecap="round" fill="none" strokeDasharray={`${len} ${len}`} strokeDashoffset={len*(1-draw)} transform="rotate(-90 52 52)"/>}</Svg><Text style={s.ringText}>{Math.round(draw*100)}%</Text></View>;
}
function TaskRow({task,onToggle,onDelete}:{task:Task,onToggle:()=>void,onDelete:()=>void}){
 const appear=useRef(new Animated.Value(0)).current;
 useEffect(()=>{const a=Animated.timing(appear,{toValue:1,duration:250,easing:Easing.out(Easing.cubic),useNativeDriver:true});a.start();return()=>a.stop();},[appear]);
 return <Animated.View style={{opacity:appear,transform:[{translateY:appear.interpolate({inputRange:[0,1],outputRange:[9,0]})}]}}><Glass style={[s.row,task.done&&s.doneRow]}>
 <Pressable accessibilityRole="checkbox" accessibilityState={{checked:task.done}} accessibilityLabel={task.done?'Отменить выполнение':'Выполнить'} onPress={onToggle} style={({pressed})=>[s.check,task.done&&s.checked,pressed&&s.pressed]}><Text style={s.checkText}>{task.done?'✓':''}</Text></Pressable>
 <Pressable onPress={onToggle} style={{flex:1,paddingVertical:8}}><Text style={[s.taskText,task.done&&s.taskDone]}>{task.text}</Text></Pressable>
 <Pressable accessibilityLabel={'Удалить: '+task.text} accessibilityRole="button" onPress={onDelete} style={({pressed})=>[s.delete,pressed&&s.pressed]}><Text style={s.deleteText}>×</Text></Pressable></Glass></Animated.View>;
}
function noun(n:number){const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'задача':a>=2&&a<=4&&(b<12||b>14)?'задачи':'задач');}
export default function App(){
 const [tasks,setTasks]=useState<Task[]>([]),[text,setText]=useState(''),[mode,setMode]=useState<Filter>(0),[ready,setReady]=useState(false),[error,setError]=useState('');
 const ref=useRef<Task[]>([]),writable=useRef(true),queue=useRef(Promise.resolve()),alive=useRef(true);
 useEffect(()=>{alive.current=true;AsyncStorage.getItem(KEY).then(raw=>{if(!alive.current)return;const next=raw===null?seed():decode(raw);if(next===null){writable.current=false;setError('Файл задач повреждён; сохранение отключено.');ref.current=[];}else ref.current=next;setTasks(ref.current);setReady(true);}).catch(()=>{if(!alive.current)return;writable.current=false;setError('Не удалось прочитать задачи.');setReady(true);});return()=>{alive.current=false};},[]);
 function commit(next:Task[]){if(!writable.current){Alert.alert('Clarity','Сохранение недоступно');return false;}ref.current=next;setTasks(next);queue.current=queue.current.catch(()=>{}).then(async()=>{try{await AsyncStorage.setItem(KEY,encode(next));if(alive.current)setError('');}catch{if(alive.current)setError('Ошибка сохранения. Повтори действие.');}});return true;}
 function create(){let next=add(ref.current,text);if(next&&commit(next)){setText('');setMode(0);Keyboard.dismiss();}else if(!next&&text.trim())setError('Введите до 240 символов.');}
 const done=tasks.filter(t=>t.done).length,total=tasks.length,value=total?done/total:0;
 const visible=filtered(tasks,mode);
 return <View style={s.root}><StatusBar style="light"/><Background/><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[s.content,{paddingTop:(Platform.OS==='android'?(RNStatusBar.currentHeight??24):48)+18}]}>
 <View style={s.header}><LinearGradient colors={['#8199eb','#485cbd']} style={s.brandIcon}><Text style={s.brandCheck}>✓</Text></LinearGradient><View style={{flex:1}}><Text style={s.brand}>CLARITY</Text><Text style={s.subbrand}>Личный список дел</Text></View></View>
 <Glass style={s.progress}><View style={{flex:1}}><Text style={s.eyebrow}>ПРОГРЕСС</Text><Text style={s.big}>{Math.round(value*100)}%</Text><Text style={s.muted}>{done} из {total} выполнено</Text></View><Ring value={value}/></Glass>
 <Glass style={s.compose}><TextInput value={text} onChangeText={setText} maxLength={240} placeholder="Новое дело" placeholderTextColor={MUTED} returnKeyType="done" onSubmitEditing={create} editable={ready&&writable.current} style={s.input}/><Pressable accessibilityLabel="Добавить задачу" accessibilityRole="button" onPress={create} disabled={!ready} style={({pressed})=>[s.add,pressed&&s.pressed]}><LinearGradient colors={['#8da4f5','#4a61bf']} style={s.addGradient}><Text style={s.plus}>+</Text></LinearGradient></Pressable></Glass>
 <View style={s.heading}><Text style={s.headingText}>Мои задачи</Text><Text style={s.muted}>{noun(total)}</Text></View>
 <Glass style={s.filters}>{(['Все','В работе','Готово'] as const).map((label,i)=><Pressable accessibilityRole="button" accessibilityState={{selected:mode===i}} onPress={()=>setMode(i as Filter)} key={label} style={({pressed})=>[s.pill,mode===i&&s.pillActive,pressed&&s.pressed]}><Text numberOfLines={1} style={[s.pillText,mode===i&&{color:WHITE,fontWeight:'600'}]}>{label} {[total,total-done,done][i]}</Text></Pressable>)}</Glass>
 {!ready?<Glass style={s.empty}><Text style={s.muted}>Загрузка…</Text></Glass>:visible.length?visible.map(t=><TaskRow key={t.id} task={t} onToggle={()=>commit(toggle(ref.current,t.id))} onDelete={()=>commit(remove(ref.current,t.id))}/>):<Glass style={s.empty}><Text style={s.muted}>{mode===2?'Пока нет выполненных задач':mode===1?'Все дела выполнены':'Добавь первое дело'}</Text></Glass>}
 {!!error&&<Text style={s.error}>{error}</Text>}<Text style={s.foot}>Локально · Expo Go · TypeScript</Text>
 </ScrollView></View>;
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:'#172546'},content:{paddingHorizontal:20,paddingBottom:36,maxWidth:560,width:'100%',alignSelf:'center'},glow:{position:'absolute',borderRadius:999},
 glass:{borderRadius:23,borderWidth:1,borderColor:'rgba(135,162,210,.39)',backgroundColor:'rgba(35,47,83,.19)',overflow:'hidden'},
 header:{flexDirection:'row',alignItems:'center',gap:14,marginBottom:22},brandIcon:{width:52,height:52,borderRadius:17,borderColor:'#9baff5',borderWidth:1,alignItems:'center',justifyContent:'center'},brandCheck:{fontSize:32,color:'#fff',fontWeight:'600'},brand:{fontSize:27,color:WHITE,fontWeight:'700'},subbrand:{fontSize:13,color:MUTED,marginTop:3},
 progress:{padding:17,flexDirection:'row',alignItems:'center',marginBottom:20},eyebrow:{fontSize:11,color:BLUE,fontWeight:'700',letterSpacing:1.6},big:{fontSize:37,color:WHITE,fontWeight:'700',marginVertical:6},muted:{fontSize:13,color:MUTED},ring:{width:104,height:104,justifyContent:'center',alignItems:'center'},ringText:{position:'absolute',fontSize:23,color:WHITE,fontWeight:'600'},
 compose:{height:69,flexDirection:'row',alignItems:'center',paddingHorizontal:11,marginBottom:24},input:{flex:1,fontSize:16,color:WHITE,paddingHorizontal:9,paddingVertical:12},add:{width:52,height:48,borderRadius:15,overflow:'hidden'},addGradient:{flex:1,borderWidth:1,borderRadius:15,borderColor:'#a5b8f5',alignItems:'center',justifyContent:'center'},plus:{fontSize:31,color:'white',fontWeight:'500'},pressed:{opacity:.67,transform:[{scale:.97}]},
 heading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:14},headingText:{fontSize:24,color:WHITE,fontWeight:'700'},filters:{flexDirection:'row',padding:4,borderRadius:17,height:46,marginBottom:12},pill:{flex:1,alignItems:'center',justifyContent:'center',borderRadius:13},pillActive:{backgroundColor:'rgba(106,137,211,.4)',borderWidth:1,borderColor:'rgba(146,174,238,.55)'},pillText:{fontSize:12,color:MUTED},
 row:{minHeight:69,paddingVertical:12,paddingLeft:11,paddingRight:7,flexDirection:'row',alignItems:'center',gap:12,marginBottom:9,borderRadius:19},doneRow:{borderColor:'rgba(112,201,187,.48)',backgroundColor:'rgba(51,109,104,.14)'},check:{height:42,width:42,borderRadius:10,borderWidth:1,borderColor:'#7c99c6',backgroundColor:'rgba(79,108,145,.24)',alignItems:'center',justifyContent:'center'},checked:{backgroundColor:'#428a82',borderColor:GREEN},checkText:{color:'#eafff8',fontSize:25,fontWeight:'600'},taskText:{fontSize:16,color:WHITE,lineHeight:23},taskDone:{color:MUTED,textDecorationLine:'line-through'},delete:{height:44,width:44,justifyContent:'center',alignItems:'center'},deleteText:{fontSize:27,color:MUTED},
 empty:{minHeight:90,alignItems:'center',justifyContent:'center',padding:14},error:{color:'#ffb5bb',fontSize:13,marginVertical:10},foot:{fontSize:11,color:MUTED,textAlign:'center',marginTop:24}
});
