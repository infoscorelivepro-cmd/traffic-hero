import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Car from './Car';
import { theme } from '../lib/theme';

// Griglia di gioco: celle di sfondo + auto animate.
export default function Board({ level, cars, size, onCarPress, carRefs, hintId }) {
  const gap = 4;
  const n = Math.max(level.rows, level.cols);
  const cell = Math.floor((size - 16 - gap * (n - 1)) / n);
  const w = level.cols * cell + (level.cols - 1) * gap;
  const h = level.rows * cell + (level.rows - 1) * gap;

  const cells = [];
  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      cells.push(
        <View key={`${r}-${c}`} style={[styles.cell, { left: c * (cell + gap), top: r * (cell + gap), width: cell, height: cell }]} />,
      );
    }
  }

  return (
    <View style={[styles.frame, { padding: 8 }]}>
      <View style={{ width: w, height: h }}>
        {cells}
        {cars.map((car) => (
          <Car
            key={car.id}
            ref={(r) => (carRefs.current[car.id] = r)}
            car={car}
            cell={cell}
            gap={gap}
            onPress={onCarPress}
            hint={hintId === car.id}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: theme.board,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: theme.cardBorder,
  },
  cell: { position: 'absolute', backgroundColor: theme.boardCell, borderRadius: 8 },
});
