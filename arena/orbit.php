<?php
declare(strict_types=1);

// Independent fixed-step replay. Only the successful attempt's steering samples
// are needed. Time spent on retries and menus stays in the server race clock.
function validOrbit(string $run,string $id,mixed $path,int $ms,array $prior,int $actions): bool {
    $levels=json_decode(file_get_contents(__DIR__.'/orbit.json'),true,32,JSON_THROW_ON_ERROR);
    $index=count($prior)-(count(course())-count($levels));
    $l=$levels[$index]??null;
    if (!$l || $l['id']!==$id || !is_string($path) || strlen($path)>2700 ||
        !preg_match('/^[0-9a-g]+$/D',$path)) return false;
    if ($index && !isset($prior[$levels[$index-1]['id']])) return false;
    $prev=end($prior);
    if (($ms-$prev['ms']+80)*30<strlen($path)*1000 ||
        $actions<=$prev['evidence']['actions']) return false;
    $variant=hexdec($run[$index]);
    $sign=fn($i)=>($variant&(1<<$i))?-1:1;
    $wave=fn($t,$v,$w)=>$w-abs(($t*$v)%(4*$w)-2*$w);
    $walls=[];$patrols=[];$drops=[];
    for($col=-6;$col<=6;$col++)$walls[]=[$col*64,-234,20];
    foreach($l['walls'] as $i=>[$y,$soft,$hard,$weak]){
        for($col=-6;$col<=6;$col++)
            $walls[]=[$col*64,$y,abs($col-$sign($i)*$weak)<=1?$soft:$hard];
        if($i>0)$patrols[]=[$y-206,$i*34,3+$i,$sign($i)];
    }
    $bossY=$y+292;
    $hp=$l['hp'];
    foreach($l['drops'] as [$u,$v,$amount]){
        $zone=0;
        foreach($l['walls'] as $w)if($v>$w[0])$zone++;
        $drops[]=[$u*$sign($zone%4),$v,$amount];
    }
    $dirs=[[0,0],[0,8],[3,7],[6,6],[7,3],[8,0],[7,-3],[6,-6],[3,-7],
        [0,-8],[-3,-7],[-6,-6],[-7,-3],[-8,0],[-7,3],[-6,6],[-3,7]];
    $x=0;$y=0;$power=12;$hearts=3;$immune=0;$blast=null;
    for($t=1;$t<=strlen($path);$t++){
        [$dx,$dy]=$dirs[intval($path[$t-1],17)];
        $nx=max(-380,min(380,$x+$dx));
        foreach($walls as [$wx,$wy,$life])if($life>0&&abs($wx-$nx)<48&&abs($wy-$y)<43)$nx=$x;
        $x=$nx;
        $ny=max(-155,min($bossY+163,$y+$dy));
        foreach($walls as [$wx,$wy,$life])if($life>0&&abs($wx-$x)<48&&abs($wy-$ny)<43)$ny=$y;
        $y=$ny;
        foreach($drops as $k=>[$u,$v,$amount]){
            if(($x-$u)**2+($y-$v)**2<=49**2){$power+=$amount;unset($drops[$k]);}
        }
        $bossX=$sign(0)*$wave($t,$l['speed'],118);
        $distance=($x-$bossX)**2+($y-$bossY)**2;
        if($t%4===0){
            $reach=96+min(39,intdiv($power,7));
            $strength=3+intdiv($power,6);
            foreach($walls as $j=>[$wx,$wy,$life]){
                if($life>0 && ($x-$wx)**2+($y-$wy)**2<=($reach+24)**2)$walls[$j][2]-=$strength;
            }
            if($distance<=($reach+60)**2 && $power>=$l['target']){
                $hp-=$strength;
                if($hp<=0)return $t===strlen($path);
            }
        }
        if($t%$l['pulse']===$l['pulse']-$l['warning']&&$y>160)$blast=[$x,$y,$t+$l['warning']];
        $hit=$distance<=91**2;
        if($blast && $blast[2]===$t){
            if(($x-$blast[0])**2+($y-$blast[1])**2<=81**2)$hit=true;
            $blast=null;
        }
        foreach($patrols as [$v,$phase,$speed,$sym]){
            if(($x-$sym*$wave($t+$phase,$speed,299))**2+($y-$v)**2<=81**2)$hit=true;
        }
        if($t>=$immune && $hit){
            $immune=$t+42;
            if(--$hearts===0)return false;
        }
    }
    return false;
}
